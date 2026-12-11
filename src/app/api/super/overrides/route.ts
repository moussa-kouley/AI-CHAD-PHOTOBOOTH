import { prisma } from "@/lib/db";
import { requirePlatformAdmin } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { writeAudit } from "@/lib/features";
import { z } from "zod";

const schema = z.object({
  scope: z.enum(["workspace", "booth"]),
  targetId: z.string(),
  featureKey: z.string(),
  enabled: z.boolean().nullable(),
});

export async function POST(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const body = schema.parse(await request.json());
    const feature = await prisma.featureFlag.findUnique({ where: { key: body.featureKey } });
    if (!feature) throw new AppError(404, "Feature not found", "NOT_FOUND");

    if (body.scope === "workspace") {
      if (body.enabled === null) {
        await prisma.workspaceFeature.deleteMany({
          where: { workspaceId: body.targetId, featureId: feature.id },
        });
      } else {
        await prisma.workspaceFeature.upsert({
          where: {
            workspaceId_featureId: { workspaceId: body.targetId, featureId: feature.id },
          },
          create: { workspaceId: body.targetId, featureId: feature.id, enabled: body.enabled },
          update: { enabled: body.enabled },
        });
      }
    } else {
      if (body.enabled === null) {
        await prisma.boothFeature.deleteMany({
          where: { boothId: body.targetId, featureId: feature.id },
        });
      } else {
        await prisma.boothFeature.upsert({
          where: {
            boothId_featureId: { boothId: body.targetId, featureId: feature.id },
          },
          create: { boothId: body.targetId, featureId: feature.id, enabled: body.enabled },
          update: { enabled: body.enabled },
        });
      }
    }

    await writeAudit({
      actorId: session.userId,
      action: "feature.override",
      entityType: body.scope,
      entityId: body.targetId,
      meta: body,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
