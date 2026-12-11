import { prisma } from "@/lib/db";
import { requireBoothAccess, requireWorkspaceRole } from "@/lib/auth";
import { boothSchema } from "@/lib/validators";
import { jsonError } from "@/lib/errors";
import { stampBoothPrints } from "@/lib/jobs";
import { brandSchema } from "@/lib/brand-schema";
import { resolveFeatures, writeAudit } from "@/lib/features";
import { getBoothPrintProfile, mergePrintSettings } from "@/lib/print-settings";
import { printProfileDto } from "@/lib/print-profile";
import { restampBoothSouvenirs } from "@/lib/restamp";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { booth } = await requireBoothAccess(id);
    const features = await resolveFeatures({ boothId: booth.id, workspaceId: booth.workspaceId });
    const boothFeatures = await prisma.boothFeature.findMany({
      where: { boothId: booth.id },
      include: { feature: true },
    });
    const printProfile = await getBoothPrintProfile(booth);
    return Response.json({
      booth,
      features,
      boothFeatures,
      printProfile: printProfileDto(printProfile),
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { booth, session } = await requireBoothAccess(id);
    await requireWorkspaceRole("admin");
    const raw = await request.json();
    const body = boothSchema.partial().parse({
      ...raw,
      brand: raw.brand ? brandSchema.parse(raw.brand) : undefined,
    });
    const printSettings =
      body.printSettings != null
        ? mergePrintSettings(booth.printSettings, body.printSettings)
        : undefined;
    const updated = await prisma.photobooth.update({
      where: { id: booth.id },
      data: {
        name: body.name,
        workflow: body.workflow,
        aspectRatio: body.aspectRatio,
        promptMode: body.promptMode,
        selectedPrompts: body.selectedPrompts ? JSON.stringify(body.selectedPrompts) : undefined,
        deliveryMode: body.deliveryMode,
        videoEnabled: body.videoEnabled,
        captureMode: body.captureMode,
        isActive: body.isActive,
        brand: body.brand ? JSON.stringify(body.brand) : undefined,
        printSettings,
      },
    });
    let restamp: Awaited<ReturnType<typeof restampBoothSouvenirs>> | null = null;
    const sizeChanged = Boolean(
      body.printSettings &&
        (body.printSettings.profileId != null ||
          body.printSettings.widthPx != null ||
          body.printSettings.heightPx != null),
    );
    if (body.restampPrints || sizeChanged) {
      restamp = await restampBoothSouvenirs(updated, 24);
    } else if (body.brand) {
      // Await on serverless — fire-and-forget is dropped when the response ends.
      await stampBoothPrints(booth.id);
    }
    await writeAudit({
      actorId: session.userId,
      action: "booth.update",
      entityType: "photobooth",
      entityId: booth.id,
      meta: { ...body, restamp },
    });
    const printProfile = await getBoothPrintProfile(updated);
    return Response.json({
      booth: updated,
      printProfile: printProfileDto(printProfile),
      restamp,
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { booth, session } = await requireBoothAccess(id);
    await requireWorkspaceRole("owner");
    await prisma.photobooth.delete({ where: { id: booth.id } });
    await writeAudit({
      actorId: session.userId,
      action: "booth.delete",
      entityType: "photobooth",
      entityId: booth.id,
      meta: { name: booth.name },
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
