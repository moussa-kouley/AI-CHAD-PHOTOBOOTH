import { prisma } from "@/lib/db";
import { requireWorkspaceRole } from "@/lib/auth";
import { jsonError } from "@/lib/errors";

export async function GET() {
  try {
    const { session } = await requireWorkspaceRole("admin");
    const workspace = await prisma.workspace.findUniqueOrThrow({
      where: { id: session.workspaceId },
    });
    const ledger = await prisma.creditLedger.findMany({
      where: { workspaceId: session.workspaceId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return Response.json({ credits: workspace.credits, ledger });
  } catch (error) {
    return jsonError(error);
  }
}
