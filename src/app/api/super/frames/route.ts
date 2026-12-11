import { prisma } from "@/lib/db";
import { requirePlatformAdmin } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { writeAudit } from "@/lib/features";
import { saveBuffer } from "@/lib/storage";
import { z } from "zod";

export async function GET() {
  try {
    await requirePlatformAdmin();
    const frames = await prisma.frameAsset.findMany({
      where: { scope: "system" },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ frames });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const form = await request.formData();
    const name = String(form.get("name") || "").trim();
    const file = form.get("file");
    const isActive = form.get("isActive") !== "false";
    if (name.length < 2) throw new AppError(400, "Name required", "BAD_REQUEST");
    if (!(file instanceof File)) throw new AppError(400, "File required", "BAD_REQUEST");
    const buffer = Buffer.from(await file.arrayBuffer());
    const saved = await saveBuffer(buffer, "uploads", file.name.endsWith(".png") ? "png" : "jpg");
    const frame = await prisma.frameAsset.create({
      data: {
        scope: "system",
        name,
        imagePath: saved.relative,
        isActive,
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
    const session = await requirePlatformAdmin();
    const body = patchSchema.parse(await request.json());
    const frame = await prisma.frameAsset.update({
      where: { id: body.id },
      data: { name: body.name, isActive: body.isActive },
    });
    await writeAudit({
      actorId: session.userId,
      action: "frame.update",
      entityType: "frame_asset",
      entityId: frame.id,
      meta: body,
    });
    return Response.json({ frame });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new AppError(400, "Missing id", "BAD_REQUEST");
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
