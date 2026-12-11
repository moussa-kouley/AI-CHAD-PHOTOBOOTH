import { prisma } from "@/lib/db";
import { requireWorkspaceRole, hashPassword } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { FEATURE_KEYS, requireFeature, writeAudit } from "@/lib/features";
import { z } from "zod";

export async function GET() {
  try {
    const { session } = await requireWorkspaceRole("admin");
    const members = await prisma.membership.findMany({
      where: { workspaceId: session.workspaceId },
      include: { user: { select: { id: true, email: true, name: true, isActive: true } } },
      orderBy: { id: "asc" },
    });
    return Response.json({ members });
  } catch (error) {
    return jsonError(error);
  }
}

const inviteSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(80).optional(),
  role: z.enum(["owner", "admin", "member"]).default("member"),
  password: z.string().min(8).max(72).optional(),
});

export async function POST(request: Request) {
  try {
    const { session } = await requireWorkspaceRole("admin");
    await requireFeature({ workspaceId: session.workspaceId }, FEATURE_KEYS.members_manage, "Member management disabled");
    const body = inviteSchema.parse(await request.json());
    let user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (!user) {
      if (!body.password || !body.name) {
        throw new AppError(400, "New users need name and password", "BAD_REQUEST");
      }
      user = await prisma.user.create({
        data: {
          email: body.email.toLowerCase(),
          name: body.name,
          passwordHash: await hashPassword(body.password),
        },
      });
    }
    const membership = await prisma.membership.upsert({
      where: {
        userId_workspaceId: { userId: user.id, workspaceId: session.workspaceId },
      },
      create: {
        userId: user.id,
        workspaceId: session.workspaceId,
        role: body.role,
        isActive: true,
      },
      update: { role: body.role, isActive: true },
    });
    await writeAudit({
      actorId: session.userId,
      action: "member.upsert",
      entityType: "membership",
      entityId: membership.id,
      meta: { email: user.email, role: body.role },
    });
    return Response.json({ membership });
  } catch (error) {
    return jsonError(error);
  }
}

const patchSchema = z.object({
  id: z.string(),
  role: z.enum(["owner", "admin", "member"]).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  try {
    const { session } = await requireWorkspaceRole("owner");
    await requireFeature({ workspaceId: session.workspaceId }, FEATURE_KEYS.members_manage, "Member management disabled");
    const body = patchSchema.parse(await request.json());
    const membership = await prisma.membership.update({
      where: { id: body.id },
      data: { role: body.role, isActive: body.isActive },
    });
    await writeAudit({
      actorId: session.userId,
      action: "member.update",
      entityType: "membership",
      entityId: membership.id,
      meta: body,
    });
    return Response.json({ membership });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const { session } = await requireWorkspaceRole("owner");
    await requireFeature({ workspaceId: session.workspaceId }, FEATURE_KEYS.members_manage, "Member management disabled");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new AppError(400, "Missing id", "BAD_REQUEST");
    const membership = await prisma.membership.findFirst({
      where: { id, workspaceId: session.workspaceId },
    });
    if (!membership) throw new AppError(404, "Not found", "NOT_FOUND");
    if (membership.userId === session.userId) {
      throw new AppError(400, "Cannot remove yourself", "BAD_REQUEST");
    }
    await prisma.membership.delete({ where: { id } });
    await writeAudit({
      actorId: session.userId,
      action: "member.delete",
      entityType: "membership",
      entityId: id,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
