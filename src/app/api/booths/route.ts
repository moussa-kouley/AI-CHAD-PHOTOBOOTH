import { nanoid } from "nanoid";
import { prisma } from "@/lib/db";
import { requireWorkspaceRole } from "@/lib/auth";
import { boothSchema } from "@/lib/validators";
import { jsonError } from "@/lib/errors";
import { hasAlibabaCredentials } from "@/lib/env";
import { FEATURE_KEYS, requireFeature, resolveFeatures, writeAudit } from "@/lib/features";

export async function GET() {
  try {
    const { session } = await requireWorkspaceRole("member");
    if (!session.workspaceId) {
      return Response.json({
        booths: [],
        credits: 0,
        plan: "none",
        workspaceName: "Platform",
        features: await resolveFeatures({}),
        demoMode: !hasAlibabaCredentials(),
      });
    }
    const booths = await prisma.photobooth.findMany({
      where: { workspaceId: session.workspaceId },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { sessions: true, generations: true } } },
    });
    const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: session.workspaceId } });
    const features = await resolveFeatures({ workspaceId: workspace.id });
    return Response.json({
      booths,
      credits: workspace.credits,
      plan: workspace.plan,
      workspaceName: workspace.name,
      features,
      demoMode: !hasAlibabaCredentials(),
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { session } = await requireWorkspaceRole("admin");
    await requireFeature({ workspaceId: session.workspaceId }, FEATURE_KEYS.booth_create, "Booth creation is disabled");
    const body = boothSchema.parse(await request.json());
    const booth = await prisma.photobooth.create({
      data: {
        workspaceId: session.workspaceId,
        name: body.name,
        slug: nanoid(10),
        publicToken: nanoid(16),
        workflow: body.workflow,
        aspectRatio: body.aspectRatio,
        promptMode: body.promptMode,
        selectedPrompts: JSON.stringify(body.selectedPrompts),
        deliveryMode: body.deliveryMode,
        videoEnabled: body.videoEnabled,
        captureMode: body.captureMode,
        brand: JSON.stringify(body.brand),
      },
    });
    await writeAudit({
      actorId: session.userId,
      action: "booth.create",
      entityType: "photobooth",
      entityId: booth.id,
      meta: { name: booth.name },
    });
    return Response.json({ booth });
  } catch (error) {
    return jsonError(error);
  }
}
