import { prisma } from "@/lib/db";
import { requirePlatformAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/errors";

export async function GET(request: Request) {
  try {
    await requirePlatformAdmin();
    const url = new URL(request.url);
    const take = Math.min(Number(url.searchParams.get("take") || 80), 200);
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take,
      include: { actor: { select: { id: true, email: true, name: true } } },
    });
    return Response.json({ logs });
  } catch (error) {
    return jsonError(error);
  }
}
