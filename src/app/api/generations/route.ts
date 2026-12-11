import { prisma } from "@/lib/db";
import { requireWorkspaceRole } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { writeAudit } from "@/lib/features";

export async function GET() {
  try {
    const { session } = await requireWorkspaceRole("member");
    const items = await prisma.generation.findMany({
      where: { booth: { workspaceId: session.workspaceId } },
      include: { booth: true, session: true },
      orderBy: { createdAt: "desc" },
      take: 60,
    });
    return Response.json({
      generations: items.map((item) => ({
        id: item.id,
        kind: item.kind,
        status: item.status,
        title: item.promptTitle,
        booth: item.booth.name,
        createdAt: item.createdAt,
        image: item.brandedPath ? `/api/media/${item.brandedPath}` : null,
        sharePath: `/s/${item.session.shareToken}`,
        error: item.error,
      })),
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const { session } = await requireWorkspaceRole("admin");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new AppError(400, "Missing id", "BAD_REQUEST");
    const found = await prisma.generation.findFirst({
      where: { id, booth: { workspaceId: session.workspaceId } },
    });
    if (!found) throw new AppError(404, "Not found", "NOT_FOUND");
    await prisma.generation.delete({ where: { id } });
    await writeAudit({
      actorId: session.userId,
      action: "generation.delete",
      entityType: "generation",
      entityId: id,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
