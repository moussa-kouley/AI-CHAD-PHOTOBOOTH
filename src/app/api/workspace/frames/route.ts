import { prisma } from "@/lib/db";
import { requireWorkspaceRole } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { FEATURE_KEYS, requireFeature, writeAudit } from "@/lib/features";
import { saveBuffer } from "@/lib/storage";
import { z } from "zod";

export async function GET() {
  try {
    const { session } = await requireWorkspaceRole("member");
    const frames = await prisma.frameAsset.findMany({
      where: {
        OR: [
          { scope: "system", isActive: true },
          { workspaceId: session.workspaceId },
        ],
      },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ frames });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { session } = await requireWorkspaceRole("admin");
    await requireFeature({ workspaceId: session.workspaceId }, FEATURE_KEYS.frames_create, "Frame creation disabled");
    const form = await request.formData();
    const name = String(form.get("name") || "").trim();
    const boothId = String(form.get("boothId") || "") || null;
    const file = form.get("file");
    if (name.length < 2) throw new AppError(400, "Name required", "BAD_REQUEST");
    if (!(file instanceof File)) throw new AppError(400, "File required", "BAD_REQUEST");
    if (boothId) {
      const booth = await prisma.photobooth.findFirst({
        where: { id: boothId, workspaceId: session.workspaceId },
      });
      if (!booth) throw new AppError(404, "Booth not found", "NOT_FOUND");
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const saved = await saveBuffer(buffer, "uploads", file.name.endsWith(".png") ? "png" : "jpg");
    const frame = await prisma.frameAsset.create({
      data: {
        scope: "custom",
        workspaceId: session.workspaceId,
        boothId,
        name,
        imagePath: saved.relative,
        isActive: true,
      },
    });
    await writeAudit({
      actorId: session.userId,
      action: "frame.create",
      entityType: "frame_asset",
      entityId: frame.id,
    });
    return Response.json({ frame });
  } catch (error) {
    return jsonError(error);
  }
}

const patchSchema = z.object({
  id: z.string(),
  name: z.string().min(2).max(80).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  try {
    const { session } = await requireWorkspaceRole("admin");
    await requireFeature({ workspaceId: session.workspaceId }, FEATURE_KEYS.frames_create, "Frame edits disabled");
    const body = patchSchema.parse(await request.json());
    const found = await prisma.frameAsset.findFirst({
      where: { id: body.id, workspaceId: session.workspaceId, scope: "custom" },
    });
    if (!found) throw new AppError(404, "Not found", "NOT_FOUND");
    const frame = await prisma.frameAsset.update({
      where: { id: found.id },
      data: { name: body.name, isActive: body.isActive },
    });
    return Response.json({ frame });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const { session } = await requireWorkspaceRole("admin");
    await requireFeature({ workspaceId: session.workspaceId }, FEATURE_KEYS.frames_create, "Frame delete disabled");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new AppError(400, "Missing id", "BAD_REQUEST");
    const found = await prisma.frameAsset.findFirst({
      where: { id, workspaceId: session.workspaceId, scope: "custom" },
    });
    if (!found) throw new AppError(404, "Not found", "NOT_FOUND");
    await prisma.frameAsset.delete({ where: { id } });
    await writeAudit({
      actorId: session.userId,
      action: "frame.delete",
      entityType: "frame_asset",
      entityId: id,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
