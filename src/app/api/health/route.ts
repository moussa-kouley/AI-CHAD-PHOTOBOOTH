import { hasAlibabaCredentials } from "@/lib/env";
import { isPrismaConnectable } from "@/lib/db-ready";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  let db: "ok" | "off" | "error" = "off";
  let pendingJobs = 0;
  if (isPrismaConnectable()) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      db = "ok";
      pendingJobs = await prisma.job.count({
        where: { status: { in: ["pending", "running"] } },
      });
    } catch {
      db = "error";
    }
  }
  return Response.json({
    ok: true,
    db,
    provider: hasAlibabaCredentials() ? "alibaba" : "demo",
    pendingJobs,
  });
}
