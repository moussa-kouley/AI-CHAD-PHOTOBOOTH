import { jsonError } from "@/lib/errors";
import { eventGuestBooth, eventGuestPrompts, EVENT_PUBLIC_TOKEN } from "@/lib/dary-agenda";
import { igfGuestBooth, igfGuestPrompts, isIgfToken } from "@/lib/igf-agenda";
import { isPrismaConnectable } from "@/lib/db-ready";
import { prisma } from "@/lib/db";
import { defaultFeatureMap, resolveFeatures } from "@/lib/features";
import { parseBrand } from "@/lib/brand-schema";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;

    if (isIgfToken(token)) {
      const features = await resolveFeatures({ captureMode: "camera_upload" });
      return Response.json(
        { booth: { ...igfGuestBooth(), captureMode: "camera_upload", features }, prompts: igfGuestPrompts(), features },
        { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } },
      );
    }

    // Festival DARY guest path stays available even when studio DB is down.
    if (token === EVENT_PUBLIC_TOKEN || !isPrismaConnectable()) {
      const booth = eventGuestBooth();
      const features = await resolveFeatures({ captureMode: "camera_upload" });
      return Response.json(
        { booth: { ...booth, captureMode: "camera_upload", features }, prompts: eventGuestPrompts(), features },
        { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } },
      );
    }

    try {
      // Explicit select avoids 500s if optional columns (printSettings, etc.) lag migrations.
      const booth = await prisma.photobooth.findUnique({
        where: { publicToken: token },
        select: {
          id: true,
          workspaceId: true,
          name: true,
          publicToken: true,
          isActive: true,
          videoEnabled: true,
          captureMode: true,
          promptMode: true,
          deliveryMode: true,
          brand: true,
          selectedPrompts: true,
          workspace: { select: { id: true, isActive: true, name: true } },
        },
      });
      if (!booth || !booth.isActive || !booth.workspace.isActive) {
        // Fall back to event payload for unknown tokens during festival ops
        if (token === EVENT_PUBLIC_TOKEN) {
          return Response.json({ booth: eventGuestBooth(), prompts: eventGuestPrompts(), features: defaultFeatureMap() });
        }
        return Response.json({ error: "Booth not found" }, { status: 404 });
      }

      const features = await resolveFeatures({ boothId: booth.id, workspaceId: booth.workspaceId });
      const brand = parseBrand(booth.brand || "{}");
      let selected: string[] = [];
      try {
        selected = JSON.parse(booth.selectedPrompts || "[]");
      } catch {
        selected = [];
      }
      const baseWhere = {
        isActive: true,
        OR: [
          { scope: "system" as const },
          { workspaceId: booth.workspaceId, scope: "custom" as const },
        ],
      };
      const prompts = await prisma.prompt.findMany({
        where: selected.length
          ? {
              AND: [
                baseWhere,
                { OR: [{ id: { in: selected } }, { title: { in: selected } }] },
              ],
            }
          : baseWhere,
        orderBy: [{ category: "asc" }, { title: "asc" }],
        take: 80,
      });

      return Response.json({
        booth: {
          id: booth.id,
          name: booth.name,
          publicToken: booth.publicToken,
          videoEnabled: booth.videoEnabled && Boolean(features.video),
          captureMode: booth.captureMode,
          promptMode: booth.promptMode,
          deliveryMode: booth.deliveryMode,
          subtitle: brand.subtitle,
          eventName: brand.eventName,
          features,
        },
        prompts: prompts.map((p) => ({ id: p.title, title: p.title, category: p.category })),
        features,
      });
    } catch {
      const booth = eventGuestBooth();
      const features = defaultFeatureMap();
      return Response.json({ booth: { ...booth, captureMode: "camera_upload", features }, prompts: eventGuestPrompts(), features });
    }
  } catch (error) {
    return jsonError(error);
  }
}
