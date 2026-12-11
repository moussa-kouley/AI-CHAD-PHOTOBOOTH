import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { env } from "./env";
import { prisma } from "./db";
import { AppError } from "./errors";
import { apiCopy } from "./studio-copy";

const cookieName = "lumen_session";

function secret() {
  return new TextEncoder().encode(env.AUTH_SECRET);
}

export type WorkspaceRole = "owner" | "admin" | "member";
export type PlatformRole = "platform" | "none";
export type AccountKind = "staff" | "customer";

export type SessionPayload = {
  userId: string;
  workspaceId: string;
  role: string;
  platformRole: PlatformRole;
  accountKind: AccountKind;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT({
    userId: payload.userId,
    workspaceId: payload.workspaceId,
    role: payload.role,
    platformRole: payload.platformRole || "none",
    accountKind: payload.accountKind || "staff",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());

  const store = await cookies();
  store.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(cookieName);
}

export async function getSession(): Promise<SessionPayload | null> {
  try {
    const store = await cookies();
    const token = store.get(cookieName)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret());
    if (!payload.userId) return null;
    return {
      userId: String(payload.userId),
      workspaceId: String(payload.workspaceId || ""),
      role: String(payload.role || "member"),
      platformRole: (String(payload.platformRole || "none") as PlatformRole) || "none",
      accountKind: (String(payload.accountKind || "staff") as AccountKind) || "staff",
    };
  } catch {
    return null;
  }
}

export async function requireSession() {
  const session = await getSession();
  if (!session) throw new AppError(401, apiCopy.signIn, "UNAUTHENTICATED");
  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || !user.isActive) throw new AppError(401, apiCopy.signIn, "UNAUTHENTICATED");
  return {
    ...session,
    platformRole: (user.platformRole as PlatformRole) || "none",
    accountKind: user.isCustomer && session.accountKind === "customer" ? ("customer" as const) : session.accountKind,
  };
}

export async function requirePlatformAdmin() {
  const session = await requireSession();
  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || user.platformRole !== "platform" || !user.isActive) {
    throw new AppError(403, "Super admin access required", "FORBIDDEN");
  }
  return { ...session, platformRole: "platform" as const };
}

const WORKSPACE_RANK: Record<string, number> = {
  member: 1,
  admin: 2,
  owner: 3,
};

export async function requireWorkspaceRole(minRole: WorkspaceRole = "member") {
  const session = await requireSession();
  if (session.platformRole === "platform") {
    return { session, membershipRole: "owner" as WorkspaceRole, elevated: true };
  }
  if (!session.workspaceId) throw new AppError(403, "Workspace required", "FORBIDDEN");

  const membership = await prisma.membership.findUnique({
    where: {
      userId_workspaceId: { userId: session.userId, workspaceId: session.workspaceId },
    },
    include: { workspace: true },
  });
  if (!membership || !membership.isActive || !membership.workspace.isActive) {
    throw new AppError(403, "Workspace access denied", "FORBIDDEN");
  }
  const rank = WORKSPACE_RANK[membership.role] || 0;
  if (rank < (WORKSPACE_RANK[minRole] || 0)) {
    throw new AppError(403, "Insufficient workspace role", "FORBIDDEN");
  }
  return { session: { ...session, role: membership.role }, membershipRole: membership.role as WorkspaceRole, elevated: false };
}

export async function requireCustomer() {
  const session = await requireSession();
  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || !user.isActive) throw new AppError(401, apiCopy.signIn, "UNAUTHENTICATED");
  if (!user.isCustomer && user.platformRole !== "platform") {
    throw new AppError(403, "Customer portal access required", "FORBIDDEN");
  }
  return { session, user };
}

export async function requireBoothAccess(boothId: string) {
  const { session } = await requireWorkspaceRole("member");
  if (session.platformRole === "platform") {
    const booth = await prisma.photobooth.findFirst({ where: { id: boothId } });
    if (!booth) throw new AppError(404, apiCopy.boothNotFound, "NOT_FOUND");
    return { session, booth };
  }
  const booth = await prisma.photobooth.findFirst({
    where: { id: boothId, workspaceId: session.workspaceId },
  });
  if (!booth) throw new AppError(404, apiCopy.boothNotFound, "NOT_FOUND");
  return { session, booth };
}

/** Build session after login: prefer active membership, else customer-only, else platform. */
export async function sessionForUser(userId: string, preferredWorkspaceId?: string | null) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.isActive) throw new AppError(401, apiCopy.signIn, "UNAUTHENTICATED");

  const memberships = await prisma.membership.findMany({
    where: { userId, isActive: true, workspace: { isActive: true } },
    orderBy: { id: "asc" },
  });

  const preferred =
    (preferredWorkspaceId && memberships.find((m) => m.workspaceId === preferredWorkspaceId)) ||
    memberships[0] ||
    null;

  if (preferred) {
    return {
      userId: user.id,
      workspaceId: preferred.workspaceId,
      role: preferred.role,
      platformRole: (user.platformRole as PlatformRole) || "none",
      accountKind: "staff" as const,
    } satisfies SessionPayload;
  }

  if (user.isCustomer) {
    return {
      userId: user.id,
      workspaceId: "",
      role: "customer",
      platformRole: (user.platformRole as PlatformRole) || "none",
      accountKind: "customer" as const,
    } satisfies SessionPayload;
  }

  if (user.platformRole === "platform") {
    return {
      userId: user.id,
      workspaceId: "",
      role: "platform",
      platformRole: "platform" as const,
      accountKind: "staff" as const,
    } satisfies SessionPayload;
  }

  throw new AppError(403, "No active workspace", "FORBIDDEN");
}
