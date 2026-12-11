import { prisma } from "@/lib/db";
import { requirePlatformAdmin } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { writeAudit } from "@/lib/features";
import { z } from "zod";

export async function GET() {
  try {
    await requirePlatformAdmin();
    const plans = await prisma.plan.findMany({
      orderBy: { sortOrder: "asc" },
      include: { features: { include: { feature: true } }, _count: { select: { workspaces: true } } },
    });
    return Response.json({ plans });
  } catch (error) {
    return jsonError(error);
  }
}

const upsertSchema = z.object({
  id: z.string().optional(),
  key: z.string().min(2).max(40),
  name: z.string().min(2).max(80),
  description: z.string().max(400).optional(),
  creditsGrant: z.number().int().min(0).default(40),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  featureKeys: z.array(z.string()).optional(),
});

export async function POST(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const body = upsertSchema.parse(await request.json());
    const plan = body.id
      ? await prisma.plan.update({
          where: { id: body.id },
          data: {
            key: body.key,
            name: body.name,
            description: body.description || "",
            creditsGrant: body.creditsGrant,
            isActive: body.isActive,
            sortOrder: body.sortOrder,
          },
        })
      : await prisma.plan.create({
          data: {
            key: body.key,
            name: body.name,
            description: body.description || "",
            creditsGrant: body.creditsGrant,
            isActive: body.isActive,
            sortOrder: body.sortOrder,
          },
        });

    if (body.featureKeys) {
      const flags = await prisma.featureFlag.findMany({ where: { key: { in: body.featureKeys } } });
      await prisma.planFeature.deleteMany({ where: { planId: plan.id } });
      if (flags.length) {
        await prisma.planFeature.createMany({
          data: flags.map((f) => ({ planId: plan.id, featureId: f.id, enabled: true })),
        });
      }
    }

    await writeAudit({
      actorId: session.userId,
      action: body.id ? "plan.update" : "plan.create",
      entityType: "plan",
      entityId: plan.id,
      meta: body,
    });
    return Response.json({ plan });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new AppError(400, "Missing id", "BAD_REQUEST");
    await prisma.plan.delete({ where: { id } });
    await writeAudit({
      actorId: session.userId,
      action: "plan.delete",
      entityType: "plan",
      entityId: id,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
