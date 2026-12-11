import { getSession, requireSession, sessionForUser, createSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasAlibabaCredentials } from "@/lib/env";
import { defaultFeatureMap, resolveFeatures } from "@/lib/features";
import { jsonError } from "@/lib/errors";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return Response.json({ user: null });

    const [user, memberships, workspace] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.userId },
        select: {
          id: true,
          name: true,
          email: true,
          platformRole: true,
          isCustomer: true,
          isActive: true,
        },
      }),
      prisma.membership.findMany({
        where: { userId: session.userId, isActive: true, workspace: { isActive: true } },
        select: {
          role: true,
          workspace: { select: { id: true, name: true, credits: true, plan: true } },
        },
      }),
      session.workspaceId
        ? prisma.workspace.findUnique({
            where: { id: session.workspaceId },
            select: { id: true, name: true, credits: true, plan: true, isActive: true },
          })
        : Promise.resolve(null),
    ]);

    if (!user || !user.isActive) return Response.json({ user: null });

    // Platform admins without an active workspace don't need full feature resolution.
    const features =
      workspace?.id
        ? await resolveFeatures({ workspaceId: workspace.id })
        : user.platformRole === "platform"
          ? defaultFeatureMap(true)
          : await resolveFeatures({});

    return Response.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          platformRole: user.platformRole,
          isCustomer: user.isCustomer,
        },
        workspace: workspace
          ? {
              id: workspace.id,
              name: workspace.name,
              credits: workspace.credits,
              plan: workspace.plan,
              isActive: workspace.isActive,
            }
          : null,
        memberships: memberships.map((m) => ({
          role: m.role,
          workspace: m.workspace,
        })),
        features,
        accountKind: session.accountKind,
        demoMode: !hasAlibabaCredentials(),
      },
      {
        headers: { "Cache-Control": "private, max-age=10" },
      },
    );
  } catch {
    return Response.json({ user: null });
  }
}

/** Switch active workspace for staff users. */
export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body = (await request.json()) as { workspaceId?: string };
    if (!body.workspaceId) return Response.json({ ok: false }, { status: 400 });
    const payload = await sessionForUser(session.userId, body.workspaceId);
    await createSession(payload);
    return Response.json({ ok: true, workspaceId: payload.workspaceId });
  } catch (error) {
    return jsonError(error);
  }
}
