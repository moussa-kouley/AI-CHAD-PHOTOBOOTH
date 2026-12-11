import { prisma } from "@/lib/db";
import { requirePlatformAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/errors";

export const dynamic = "force-dynamic";

/** Lightweight dashboard counts — avoids loading full tenant/user lists. */
export async function GET() {
  try {
    await requirePlatformAdmin();
    const [tenants, users, plans, features] = await Promise.all([
      prisma.workspace.count(),
      prisma.user.count(),
      prisma.plan.count(),
      prisma.featureFlag.count(),
    ]);
    return Response.json(
      { tenants, users, plans, features },
      {
        headers: {
          "Cache-Control": "private, max-age=15",
        },
      },
    );
  } catch (error) {
    return jsonError(error);
  }
}
