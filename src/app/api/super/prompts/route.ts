import { prisma } from "@/lib/db";
import { requirePlatformAdmin } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { writeAudit } from "@/lib/features";
import { z } from "zod";

export async function GET() {
  try {
    await requirePlatformAdmin();
    const prompts = await prisma.prompt.findMany({
      where: { scope: "system" },
      orderBy: [{ category: "asc" }, { title: "asc" }],
    });
    return Response.json({ prompts });
  } catch (error) {
    return jsonError(error);
  }
}

const schema = z.object({
  id: z.string().optional(),
  category: z.string().min(1).max(40),
  title: z.string().min(1).max(80),
  body: z.string().min(10),
  videoHint: z.string().max(400).optional(),
  isActive: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const body = schema.parse(await request.json());
    const prompt = body.id
      ? await prisma.prompt.update({
          where: { id: body.id },
          data: {
            category: body.category,
            title: body.title,
            body: body.body,
            videoHint: body.videoHint,
            isActive: body.isActive,
            scope: "system",
            workspaceId: null,
          },
        })
      : await prisma.prompt.create({
          data: {
            scope: "system",
            category: body.category,
            title: body.title,
            body: body.body,
            videoHint: body.videoHint || "Subtle camera push-in, keep face identity.",
            isActive: body.isActive,
          },
        });
    await writeAudit({
      actorId: session.userId,
      action: body.id ? "system_prompt.update" : "system_prompt.create",
      entityType: "prompt",
      entityId: prompt.id,
    });
    return Response.json({ prompt });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requirePlatformAdmin();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new AppError(400, "Missing id", "BAD_REQUEST");
    await prisma.prompt.delete({ where: { id } });
    await writeAudit({
      actorId: session.userId,
      action: "system_prompt.delete",
      entityType: "prompt",
      entityId: id,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
