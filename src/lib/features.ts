import { prisma } from "./db";
import { AppError } from "./errors";
import { isPrismaConnectable } from "./db-ready";
import { logger } from "./logger";

/** Canonical feature keys used across panels and kiosk. */
export const FEATURE_KEYS = {
  camera: "camera",
  upload: "upload",
  video: "video",
  frames_create: "frames_create",
  frames_use: "frames_use",
  prompts_customize: "prompts_customize",
  prompts_system: "prompts_system",
  credits_spend: "credits_spend",
  customer_portal: "customer_portal",
  booth_create: "booth_create",
  members_manage: "members_manage",
} as const;

export type FeatureKey = (typeof FEATURE_KEYS)[keyof typeof FEATURE_KEYS];

export const DEFAULT_FEATURES: Array<{
  key: FeatureKey;
  name: string;
  description: string;
  category: string;
}> = [
  { key: FEATURE_KEYS.camera, name: "Camera capture", description: "Allow live camera on kiosk", category: "capture" },
  { key: FEATURE_KEYS.upload, name: "Upload capture", description: "Allow photo upload on kiosk", category: "capture" },
  { key: FEATURE_KEYS.video, name: "Video generation", description: "Allow AI video souvenirs", category: "media" },
  { key: FEATURE_KEYS.frames_create, name: "Create frames", description: "Upload/create custom frames", category: "frames" },
  { key: FEATURE_KEYS.frames_use, name: "Use frames", description: "Apply branded frames to outputs", category: "frames" },
  { key: FEATURE_KEYS.prompts_customize, name: "Customize prompts", description: "Create/edit custom looks", category: "prompts" },
  { key: FEATURE_KEYS.prompts_system, name: "System prompts", description: "Use platform system looks", category: "prompts" },
  { key: FEATURE_KEYS.credits_spend, name: "Spend credits", description: "Deduct credits on generation", category: "billing" },
  { key: FEATURE_KEYS.customer_portal, name: "Customer portal", description: "End-guest account gallery", category: "portal" },
  { key: FEATURE_KEYS.booth_create, name: "Create booths", description: "Open new photobooths", category: "studio" },
  { key: FEATURE_KEYS.members_manage, name: "Manage members", description: "Invite and manage workspace members", category: "studio" },
];

export type FeatureMap = Record<string, boolean>;

export function defaultFeatureMap(allOn = true): FeatureMap {
  const map: FeatureMap = {};
  for (const item of DEFAULT_FEATURES) map[item.key] = allOn;
  return map;
}

function captureFromMode(mode: string): Pick<FeatureMap, "camera" | "upload"> {
  if (mode === "camera_only") return { camera: true, upload: false };
  if (mode === "upload_only") return { camera: false, upload: true };
  return { camera: true, upload: true };
}

/** Resolve effective features: flag catalog → plan → workspace override → booth override → captureMode. */
export async function resolveFeatures(opts: {
  workspaceId?: string | null;
  boothId?: string | null;
  planKey?: string | null;
  captureMode?: string | null;
}): Promise<FeatureMap> {
  const map = defaultFeatureMap(true);
  if (!isPrismaConnectable()) {
    if (opts.captureMode) {
      const capture = captureFromMode(opts.captureMode);
      map.camera = capture.camera;
      map.upload = capture.upload;
    }
    return map;
  }

  try {
    const flags = await prisma.featureFlag.findMany();
    if (flags.length) {
      for (const key of Object.keys(map)) map[key] = false;
      for (const flag of flags) map[flag.key] = flag.isActive;
    }

    let workspaceId = opts.workspaceId || null;
    let booth: {
      id: string;
      workspaceId: string;
      captureMode: string;
      videoEnabled: boolean;
      isActive: boolean;
    } | null = null;

    if (opts.boothId) {
      booth = await prisma.photobooth.findUnique({
        where: { id: opts.boothId },
        select: { id: true, workspaceId: true, captureMode: true, videoEnabled: true, isActive: true },
      });
      if (booth) workspaceId = booth.workspaceId;
    }

    if (workspaceId) {
      const workspace = await prisma.workspace.findUnique({
        where: { id: workspaceId },
        include: {
          planRef: { include: { features: { include: { feature: true } } } },
          features: { include: { feature: true } },
        },
      });
      if (!workspace || !workspace.isActive) {
        for (const key of Object.keys(map)) map[key] = false;
        return map;
      }

      const planFeatures = workspace.planRef?.features || [];
      if (planFeatures.length) {
        for (const key of Object.keys(map)) map[key] = false;
        for (const link of planFeatures) {
          if (link.feature.isActive) map[link.feature.key] = link.enabled;
        }
      }

      for (const override of workspace.features) {
        if (override.enabled !== null && override.enabled !== undefined) {
          map[override.feature.key] = Boolean(override.enabled) && override.feature.isActive;
        }
      }
    } else if (opts.planKey) {
      const plan = await prisma.plan.findUnique({
        where: { key: opts.planKey },
        include: { features: { include: { feature: true } } },
      });
      if (plan?.features.length) {
        for (const key of Object.keys(map)) map[key] = false;
        for (const link of plan.features) {
          if (link.feature.isActive) map[link.feature.key] = link.enabled;
        }
      }
    }

    if (booth) {
      if (!booth.isActive) {
        for (const key of Object.keys(map)) map[key] = false;
        return map;
      }
      const boothOverrides = await prisma.boothFeature.findMany({
        where: { boothId: booth.id },
        include: { feature: true },
      });
      for (const override of boothOverrides) {
        if (override.enabled !== null && override.enabled !== undefined) {
          map[override.feature.key] = Boolean(override.enabled) && override.feature.isActive;
        }
      }
      const capture = captureFromMode(booth.captureMode);
      map[FEATURE_KEYS.camera] = Boolean(map[FEATURE_KEYS.camera]) && capture.camera;
      map[FEATURE_KEYS.upload] = Boolean(map[FEATURE_KEYS.upload]) && capture.upload;
      if (!booth.videoEnabled) map[FEATURE_KEYS.video] = false;
    } else if (opts.captureMode) {
      const capture = captureFromMode(opts.captureMode);
      map[FEATURE_KEYS.camera] = Boolean(map[FEATURE_KEYS.camera]) && capture.camera;
      map[FEATURE_KEYS.upload] = Boolean(map[FEATURE_KEYS.upload]) && capture.upload;
    }

    return map;
  } catch (error) {
    logger.warn({ err: error }, "resolveFeatures fell back to defaults");
    const fallback = defaultFeatureMap(true);
    if (opts.captureMode) {
      const capture = captureFromMode(opts.captureMode);
      fallback.camera = capture.camera;
      fallback.upload = capture.upload;
    }
    return fallback;
  }
}

export function featureEnabled(map: FeatureMap, key: FeatureKey | string) {
  return Boolean(map[key]);
}

export async function requireFeature(
  opts: { workspaceId?: string | null; boothId?: string | null },
  key: FeatureKey | string,
  message = "This feature is disabled",
) {
  const map = await resolveFeatures(opts);
  if (!featureEnabled(map, key)) {
    throw new AppError(403, message, "FEATURE_DISABLED");
  }
  return map;
}

export async function writeAudit(input: {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  meta?: Record<string, unknown>;
}) {
  if (!isPrismaConnectable()) return;
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId || null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId || null,
        meta: JSON.stringify(input.meta || {}),
      },
    });
  } catch (error) {
    logger.warn({ err: error }, "audit write skipped");
  }
}
