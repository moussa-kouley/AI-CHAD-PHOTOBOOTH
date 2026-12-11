import { prisma } from "@/lib/db";
import { requirePlatformAdmin, hashPassword } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { writeAudit } from "@/lib/features";
import { z } from "zod";

export async function GET() {
  try {
    await requirePlatformAdmin();
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        platformRole: true,
        isActive: true,
        isCustomer: true,
        createdAt: true,
        memberships: {
          include: { workspace: { select: { id: true, name: true } } },
        },
      },
    });
    return Response.json({ users });
  } catch (error) {
    return jsonError(error);
  }
}

const createSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(72),
  platformRole: z.enum(["none", "platform"]).default("none"),
  isCustomer: z.boolean().default(false),
  workspaceId: z.string().optional(),
  workspaceRole: z.enum(["owner", "admin", "member"]).default("member"),
});

export async function POST(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const body = createSchema.parse(await request.json());
    const existing = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (existing) throw new AppError(409, "Email taken", "EMAIL_TAKEN");
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email.toLowerCase(),
        passwordHash: await hashPassword(body.password),
        platformRole: body.platformRole,
        isCustomer: body.isCustomer,
      },
    });
    if (body.workspaceId) {
      await prisma.membership.create({
        data: { userId: user.id, workspaceId: body.workspaceId, role: body.workspaceRole },
      });
    }
    await writeAudit({
      actorId: session.userId,
      action: "user.create",
      entityType: "user",
      entityId: user.id,
      meta: { email: user.email, platformRole: user.platformRole },
    });
    return Response.json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    return jsonError(error);
  }
}

const patchSchema = z.object({
  id: z.string(),
  name: z.string().min(2).max(80).optional(),
  isActive: z.boolean().optional(),
  isCustomer: z.boolean().optional(),
  platformRole: z.enum(["none", "platform"]).optional(),
  password: z.string().min(8).max(72).optional(),
});

export async function PATCH(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const body = patchSchema.parse(await request.json());
    const user = await prisma.user.update({
      where: { id: body.id },
      data: {
        name: body.name,
        isActive: body.isActive,
        isCustomer: body.isCustomer,
        platformRole: body.platformRole,
        passwordHash: body.password ? await hashPassword(body.password) : undefined,
      },
    });
    await writeAudit({
      actorId: session.userId,
      action: "user.update",
      entityType: "user",
      entityId: user.id,
      meta: body,
    });
    return Response.json({ user });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new AppError(400, "Missing id", "BAD_REQUEST");
    if (id === session.userId) throw new AppError(400, "Cannot delete yourself", "BAD_REQUEST");
    await prisma.user.delete({ where: { id } });
    await writeAudit({
      actorId: session.userId,
      action: "user.delete",
      entityType: "user",
      entityId: id,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
