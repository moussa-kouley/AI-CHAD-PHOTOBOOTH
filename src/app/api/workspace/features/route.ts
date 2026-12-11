import { prisma } from "@/lib/db";
import { requireWorkspaceRole } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { resolveFeatures, writeAudit } from "@/lib/features";
import { z } from "zod";

export async function GET() {
  try {
    const { session } = await requireWorkspaceRole("admin");
    const features = await resolveFeatures({ workspaceId: session.workspaceId });
    const catalog = await prisma.featureFlag.findMany({ orderBy: [{ category: "asc" }, { key: "asc" }] });
    const overrides = await prisma.workspaceFeature.findMany({
      where: { workspaceId: session.workspaceId },
      include: { feature: true },
    });
    return Response.json({ features, catalog, overrides });
  } catch (error) {
    return jsonError(error);
  }
}

const schema = z.object({
  featureKey: z.string(),
  enabled: z.boolean().nullable(),
  boothId: z.string().optional(),
  captureMode: z.enum(["camera_upload", "camera_only", "upload_only"]).optional(),
});

export async function POST(request: Request) {
  try {
    const { session } = await requireWorkspaceRole("owner");
    const body = schema.parse(await request.json());

    if (body.boothId && body.captureMode) {
      const booth = await prisma.photobooth.findFirst({
        where: { id: body.boothId, workspaceId: session.workspaceId },
      });
      if (!booth) throw new AppError(404, "Booth not found", "NOT_FOUND");
      await prisma.photobooth.update({
        where: { id: booth.id },
        data: { captureMode: body.captureMode },
      });
    }

    if (body.featureKey) {
      const feature = await prisma.featureFlag.findUnique({ where: { key: body.featureKey } });
      if (!feature) throw new AppError(404, "Feature not found", "NOT_FOUND");

      if (body.boothId) {
        if (body.enabled === null) {
          await prisma.boothFeature.deleteMany({
            where: { boothId: body.boothId, featureId: feature.id },
          });
        } else {
          await prisma.boothFeature.upsert({
            where: { boothId_featureId: { boothId: body.boothId, featureId: feature.id } },
            create: { boothId: body.boothId, featureId: feature.id, enabled: body.enabled },
            update: { enabled: body.enabled },
          });
        }
      } else if (body.enabled === null) {
        await prisma.workspaceFeature.deleteMany({
          where: { workspaceId: session.workspaceId, featureId: feature.id },
        });
      } else {
        await prisma.workspaceFeature.upsert({
          where: {
            workspaceId_featureId: { workspaceId: session.workspaceId, featureId: feature.id },
          },
          create: { workspaceId: session.workspaceId, featureId: feature.id, enabled: body.enabled },
          update: { enabled: body.enabled },
        });
      }
    }

    await writeAudit({
      actorId: session.userId,
      action: "workspace.feature",
      entityType: "workspace",
      entityId: session.workspaceId,
      meta: body,
    });
    const features = await resolveFeatures({
      workspaceId: session.workspaceId,
      boothId: body.boothId,
    });
    return Response.json({ ok: true, features });
  } catch (error) {
    return jsonError(error);
  }
}
