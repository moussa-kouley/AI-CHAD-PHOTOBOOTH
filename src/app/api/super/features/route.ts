import { prisma } from "@/lib/db";
import { requirePlatformAdmin } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { writeAudit } from "@/lib/features";
import { z } from "zod";

export async function GET() {
  try {
    await requirePlatformAdmin();
    const features = await prisma.featureFlag.findMany({ orderBy: [{ category: "asc" }, { key: "asc" }] });
    return Response.json({ features });
  } catch (error) {
    return jsonError(error);
  }
}

const schema = z.object({
  id: z.string().optional(),
  key: z.string().min(2).max(60),
  name: z.string().min(2).max(80),
  description: z.string().max(400).optional(),
  category: z.string().max(40).default("general"),
  isActive: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const body = schema.parse(await request.json());
    const feature = body.id
      ? await prisma.featureFlag.update({
          where: { id: body.id },
          data: {
            key: body.key,
            name: body.name,
            description: body.description || "",
            category: body.category,
            isActive: body.isActive,
          },
        })
      : await prisma.featureFlag.create({
          data: {
            key: body.key,
            name: body.name,
            description: body.description || "",
            category: body.category,
            isActive: body.isActive,
          },
        });
    await writeAudit({
      actorId: session.userId,
      action: body.id ? "feature.update" : "feature.create",
      entityType: "feature_flag",
      entityId: feature.id,
      meta: body,
    });
    return Response.json({ feature });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new AppError(400, "Missing id", "BAD_REQUEST");
    await prisma.featureFlag.delete({ where: { id } });
    await writeAudit({
      actorId: session.userId,
      action: "feature.delete",
      entityType: "feature_flag",
      entityId: id,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
