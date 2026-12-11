import { prisma } from "@/lib/db";
import { requirePlatformAdmin } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { grantCredits } from "@/lib/credits";
import { writeAudit } from "@/lib/features";
import { z } from "zod";

export async function GET() {
  try {
    await requirePlatformAdmin();
    const tenants = await prisma.workspace.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        plan: true,
        credits: true,
        isActive: true,
        createdAt: true,
        _count: { select: { booths: true, memberships: true } },
      },
    });
    return Response.json({ tenants });
  } catch (error) {
    return jsonError(error);
  }
}

const createSchema = z.object({
  name: z.string().min(2).max(80),
  planKey: z.string().default("free"),
  credits: z.number().int().min(0).optional(),
  ownerEmail: z.string().email().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const body = createSchema.parse(await request.json());
    const plan = await prisma.plan.findUnique({ where: { key: body.planKey } });
    const workspace = await prisma.workspace.create({
      data: {
        name: body.name,
        plan: plan?.key || body.planKey,
        planId: plan?.id,
        credits: body.credits ?? plan?.creditsGrant ?? 40,
      },
    });
    if (body.ownerEmail) {
      const user = await prisma.user.findUnique({ where: { email: body.ownerEmail.toLowerCase() } });
      if (!user) throw new AppError(404, "Owner user not found", "NOT_FOUND");
      await prisma.membership.create({
        data: { userId: user.id, workspaceId: workspace.id, role: "owner" },
      });
    }
    await writeAudit({
      actorId: session.userId,
      action: "tenant.create",
      entityType: "workspace",
      entityId: workspace.id,
      meta: body,
    });
    return Response.json({ workspace });
  } catch (error) {
    return jsonError(error);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).max(80).optional(),
  isActive: z.boolean().optional(),
  planKey: z.string().optional(),
  creditsDelta: z.number().int().optional(),
});

export async function PATCH(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const body = patchSchema.parse(await request.json());
    const plan = body.planKey ? await prisma.plan.findUnique({ where: { key: body.planKey } }) : null;
    const workspace = await prisma.workspace.update({
      where: { id: body.id },
      data: {
        name: body.name,
        isActive: body.isActive,
        plan: plan?.key,
        planId: plan?.id,
      },
    });
    if (body.creditsDelta && body.creditsDelta > 0) {
      await grantCredits(workspace.id, body.creditsDelta, "super_admin_adjust");
    } else if (body.creditsDelta && body.creditsDelta < 0) {
      await prisma.$transaction([
        prisma.workspace.update({
          where: { id: workspace.id },
          data: { credits: { decrement: Math.abs(body.creditsDelta) } },
        }),
        prisma.creditLedger.create({
          data: {
            workspaceId: workspace.id,
            delta: body.creditsDelta,
            reason: "super_admin_adjust",
          },
        }),
      ]);
    }
    await writeAudit({
      actorId: session.userId,
      action: "tenant.update",
      entityType: "workspace",
      entityId: workspace.id,
      meta: body,
    });
    return Response.json({ workspace });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new AppError(400, "Missing id", "BAD_REQUEST");
    await prisma.workspace.delete({ where: { id } });
    await writeAudit({
      actorId: session.userId,
      action: "tenant.delete",
      entityType: "workspace",
      entityId: id,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
