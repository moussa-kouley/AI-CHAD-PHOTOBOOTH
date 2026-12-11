/**
 * Print / AirPrint profile — Canon SELPHY CP1500 (10×15 / 4×6) by default.
 *
 * Resolution order for a booth:
 *   1. Photobooth.printSettings (DB JSON)
 *   2. NEXT_PUBLIC_* env overrides
 *   3. Named profile defaults (selphy-cp1500-4x6 | instagram-4x5)
 *
 * Framed export, souvenir UI, and preview should call resolvePrintProfile /
 * getBoothPrintProfile — not scatter magic numbers.
 */

import { z } from "zod";

export type PrintProfileId = "selphy-cp1500-4x6" | "instagram-4x5";

export type PrintProfile = {
  profileId: PrintProfileId;
  widthPx: number;
  heightPx: number;
  aspect: number;
  paperLabel: string;
  orientation: "portrait" | "landscape";
  maxPrintsPerSouvenir: number;
  allowPrint: boolean;
};

/** Partial overrides stored on Photobooth.printSettings or env. */
export type PrintSettingsInput = {
  profileId?: PrintProfileId;
  widthPx?: number;
  heightPx?: number;
  paperLabel?: string;
  maxPrintsPerSouvenir?: number;
  allowPrint?: boolean;
};

export const SELPHY_CP1500_4X6: PrintProfile = {
  profileId: "selphy-cp1500-4x6",
  widthPx: 1200,
  heightPx: 1800,
  aspect: 1200 / 1800,
  paperLabel: "10×15 cm (4×6)",
  orientation: "portrait",
  maxPrintsPerSouvenir: 3,
  allowPrint: true,
};

export const INSTAGRAM_4X5: PrintProfile = {
  profileId: "instagram-4x5",
  widthPx: 1080,
  heightPx: 1350,
  aspect: 1080 / 1350,
  paperLabel: "4:5 social",
  orientation: "portrait",
  maxPrintsPerSouvenir: 3,
  allowPrint: true,
};

export const PRINT_PROFILES: Record<PrintProfileId, PrintProfile> = {
  "selphy-cp1500-4x6": SELPHY_CP1500_4X6,
  "instagram-4x5": INSTAGRAM_4X5,
};

export const PRINT_PROFILE_OPTIONS = [
  {
    id: "selphy-cp1500-4x6" as const,
    label: "SELPHY 4×6",
    detail: "1200×1800 · 10×15 cm · CP1500",
  },
  {
    id: "instagram-4x5" as const,
    label: "Social 4:5",
    detail: "1080×1350 · feed portrait",
  },
];

const DEFAULT_PROFILE_ID: PrintProfileId = "selphy-cp1500-4x6";

export const printSettingsSchema = z.object({
  profileId: z.enum(["selphy-cp1500-4x6", "instagram-4x5"]).optional(),
  widthPx: z.number().int().positive().max(6000).optional(),
  heightPx: z.number().int().positive().max(6000).optional(),
  paperLabel: z.string().max(48).optional(),
  maxPrintsPerSouvenir: z.number().int().min(0).max(50).optional(),
  allowPrint: z.boolean().optional(),
});

function parsePositiveInt(raw: string | undefined, fallback: number) {
  if (!raw?.trim()) return fallback;
  const n = Number.parseInt(raw.trim(), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function parseBool(raw: string | undefined, fallback: boolean) {
  if (raw == null || raw.trim() === "") return fallback;
  const v = raw.trim().toLowerCase();
  if (v === "1" || v === "true" || v === "yes") return true;
  if (v === "0" || v === "false" || v === "no") return false;
  return fallback;
}

export function isPrintProfileId(value: unknown): value is PrintProfileId {
  return value === "selphy-cp1500-4x6" || value === "instagram-4x5";
}

export function parsePrintSettings(raw: string | null | undefined): PrintSettingsInput {
  if (!raw?.trim()) return {};
  try {
    return printSettingsSchema.parse(JSON.parse(raw));
  } catch {
    return {};
  }
}

/** Env-layer overrides (no secrets — NEXT_PUBLIC_* only). */
export function envPrintOverrides(): PrintSettingsInput {
  const profileId = process.env.NEXT_PUBLIC_PRINT_PROFILE;
  return {
    profileId: isPrintProfileId(profileId) ? profileId : undefined,
    widthPx: process.env.NEXT_PUBLIC_PRINT_WIDTH_PX
      ? parsePositiveInt(process.env.NEXT_PUBLIC_PRINT_WIDTH_PX, 0) || undefined
      : undefined,
    heightPx: process.env.NEXT_PUBLIC_PRINT_HEIGHT_PX
      ? parsePositiveInt(process.env.NEXT_PUBLIC_PRINT_HEIGHT_PX, 0) || undefined
      : undefined,
    maxPrintsPerSouvenir: process.env.NEXT_PUBLIC_MAX_PRINTS_PER_SOUVENIR
      ? parsePositiveInt(process.env.NEXT_PUBLIC_MAX_PRINTS_PER_SOUVENIR, 0) || undefined
      : undefined,
    allowPrint:
      process.env.NEXT_PUBLIC_ALLOW_PRINT != null && process.env.NEXT_PUBLIC_ALLOW_PRINT !== ""
        ? parseBool(process.env.NEXT_PUBLIC_ALLOW_PRINT, true)
        : undefined,
  };
}

/**
 * Merge booth/DB overrides over env over named profile defaults.
 * Prefer this over reading SOCIAL_W/H magic numbers in new code.
 */
export function resolvePrintProfile(overrides: PrintSettingsInput = {}): PrintProfile {
  const env = envPrintOverrides();
  const profileId =
    (isPrintProfileId(overrides.profileId) && overrides.profileId) ||
    (isPrintProfileId(env.profileId) && env.profileId) ||
    DEFAULT_PROFILE_ID;
  const base = PRINT_PROFILES[profileId];
  const widthPx = overrides.widthPx || env.widthPx || base.widthPx;
  const heightPx = overrides.heightPx || env.heightPx || base.heightPx;
  return {
    ...base,
    profileId,
    widthPx,
    heightPx,
    aspect: widthPx / heightPx,
    paperLabel: overrides.paperLabel?.trim() || base.paperLabel,
    maxPrintsPerSouvenir:
      overrides.maxPrintsPerSouvenir ?? env.maxPrintsPerSouvenir ?? base.maxPrintsPerSouvenir,
    allowPrint: overrides.allowPrint ?? env.allowPrint ?? base.allowPrint,
  };
}

/** Sync snapshot from env + defaults (import-time / client fallback). */
export function getPrintProfile(): PrintProfile {
  return resolvePrintProfile();
}

export const ACTIVE_PRINT_PROFILE = getPrintProfile();

export function serializePrintSettings(profile: PrintSettingsInput): string {
  const clean = printSettingsSchema.parse(profile);
  return JSON.stringify(clean);
}

/** Public DTO for souvenir / admin (no secrets). */
export function printProfileDto(profile: PrintProfile) {
  return {
    profileId: profile.profileId,
    widthPx: profile.widthPx,
    heightPx: profile.heightPx,
    aspect: profile.aspect,
    paperLabel: profile.paperLabel,
    orientation: profile.orientation,
    maxPrintsPerSouvenir: profile.maxPrintsPerSouvenir,
    allowPrint: profile.allowPrint,
  };
}

/** Optimistic client mirror — server quota is authoritative. */
const quotaKey = (token: string) => `abbaly:print-quota:${token}`;

export function getLocalPrintsUsed(token: string): number {
  if (typeof window === "undefined") return 0;
  const raw = sessionStorage.getItem(quotaKey(token));
  const n = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function setLocalPrintsUsed(token: string, used: number) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(quotaKey(token), String(Math.max(0, used)));
}

/** @deprecated Prefer server quota; kept for optimistic UI. */
export function getPrintsUsed(token: string) {
  return getLocalPrintsUsed(token);
}

/** @deprecated Prefer server quota. */
export function getPrintsRemaining(token: string, max = ACTIVE_PRINT_PROFILE.maxPrintsPerSouvenir) {
  return Math.max(0, max - getLocalPrintsUsed(token));
}

/** @deprecated Prefer POST /api/sessions/[token]/print */
export function recordPrintsUsed(token: string, count: number) {
  const next = getLocalPrintsUsed(token) + Math.max(0, count);
  setLocalPrintsUsed(token, next);
  return next;
}
