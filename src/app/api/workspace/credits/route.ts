import { requireWorkspaceRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { grantCredits } from "@/lib/credits";
import { jsonError, AppError } from "@/lib/errors";
import { writeAudit } from "@/lib/features";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    rateLimit(`credits:${clientIp(request)}`, 8);
    const { session } = await requireWorkspaceRole("admin");
    if (!session.workspaceId) throw new AppError(400, "Workspace required", "NO_WORKSPACE");
    await grantCredits(session.workspaceId, 25, "event_pack");
    const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: session.workspaceId } });
    await writeAudit({
      actorId: session.userId,
      action: "credits.grant",
      entityType: "workspace",
      entityId: workspace.id,
      meta: { delta: 25, reason: "event_pack" },
    });
    return Response.json({ credits: workspace.credits });
  } catch (error) {
    return jsonError(error);
  }
}
