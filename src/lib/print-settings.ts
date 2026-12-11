import "server-only";
import { prisma } from "./db";
import { isPrismaConnectable } from "./db-ready";
import {
  parsePrintSettings,
  printProfileDto,
  printSettingsSchema,
  resolvePrintProfile,
  type PrintProfile,
  type PrintSettingsInput,
} from "./print-profile";
import { readEventSession, updateEventSessionPrints } from "./event-guest-print";
import { AppError } from "./errors";
import { apiCopy } from "./studio-copy";

export async function getBoothPrintProfile(booth: {
  printSettings?: string | null;
}): Promise<PrintProfile> {
  return resolvePrintProfile(parsePrintSettings(booth.printSettings));
}

export async function getBoothPrintProfileByToken(publicToken: string): Promise<PrintProfile> {
  if (!isPrismaConnectable()) return resolvePrintProfile();
  try {
    const booth = await prisma.photobooth.findUnique({
      where: { publicToken },
      select: { printSettings: true },
    });
    if (!booth) return resolvePrintProfile();
    return getBoothPrintProfile(booth);
  } catch {
    return resolvePrintProfile();
  }
}

export async function getBoothPrintProfileById(boothId: string): Promise<PrintProfile> {
  if (!isPrismaConnectable()) return resolvePrintProfile();
  try {
    const booth = await prisma.photobooth.findUnique({
      where: { id: boothId },
      select: { printSettings: true },
    });
    if (!booth) return resolvePrintProfile();
    return getBoothPrintProfile(booth);
  } catch {
    return resolvePrintProfile();
  }
}

export type PrintQuotaState = {
  profile: PrintProfile;
  printsRequested: number;
  remaining: number;
  maxPrints: number;
  allowPrint: boolean;
};

async function readDbPrints(shareToken: string): Promise<number | null> {
  if (!isPrismaConnectable()) return null;
  try {
    const row = await prisma.session.findUnique({
      where: { shareToken },
      select: { printsRequested: true },
    });
    return row?.printsRequested ?? null;
  } catch {
    return null;
  }
}

async function writeDbPrints(shareToken: string, boothId: string | null, next: number) {
  if (!isPrismaConnectable()) return;
  try {
    const existing = await prisma.session.findUnique({ where: { shareToken }, select: { id: true } });
    if (existing) {
      await prisma.session.update({
        where: { id: existing.id },
        data: { printsRequested: next },
      });
      return;
    }
    if (!boothId) return;
    await prisma.session.create({
      data: {
        boothId,
        shareToken,
        status: "complete",
        consent: true,
        printsRequested: next,
      },
    });
  } catch {
    /* Event JSON remains source of truth when DB write fails */
  }
}

export async function getPrintQuota(shareToken: string): Promise<PrintQuotaState> {
  const event = await readEventSession(shareToken);
  if (!event) throw new AppError(404, apiCopy.sessionExpired, "NOT_FOUND");

  const profile = await getBoothPrintProfileByToken(event.booth.publicToken);
  const fileUsed = Math.max(0, event.printsRequested || 0);
  const dbUsed = await readDbPrints(shareToken);
  const printsRequested = Math.max(fileUsed, dbUsed ?? 0);
  const maxPrints = profile.maxPrintsPerSouvenir;
  const remaining = profile.allowPrint ? Math.max(0, maxPrints - printsRequested) : 0;

  return {
    profile,
    printsRequested,
    remaining,
    maxPrints,
    allowPrint: profile.allowPrint && maxPrints > 0,
  };
}

/**
 * Record print *jobs requested* (AirPrint dialog opened). Physical success is not
 * guaranteed by the browser — guest copy should say impressions demandées.
 */
export async function requestPrintJobs(shareToken: string, count: number): Promise<PrintQuotaState> {
  const qty = Math.floor(count);
  if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
    throw new AppError(400, "Nombre d’impressions invalide", "BAD_PRINT_COUNT");
  }

  const event = await readEventSession(shareToken);
  if (!event) throw new AppError(404, apiCopy.sessionExpired, "NOT_FOUND");

  const profile = await getBoothPrintProfileByToken(event.booth.publicToken);
  if (!profile.allowPrint || profile.maxPrintsPerSouvenir <= 0) {
    throw new AppError(403, "Impression désactivée pour ce booth", "PRINT_DISABLED");
  }

  // Soft race guard: re-read once before write (kiosk is usually single-device).
  const fresh = await readEventSession(shareToken);
  const fileUsed = Math.max(0, fresh?.printsRequested || event.printsRequested || 0);
  const dbUsed = await readDbPrints(shareToken);
  const used = Math.max(fileUsed, dbUsed ?? 0);
  const remaining = Math.max(0, profile.maxPrintsPerSouvenir - used);
  if (qty > remaining) {
    throw new AppError(409, "Limite d’impressions atteinte pour ce souvenir", "PRINT_QUOTA");
  }

  const next = used + qty;
  await updateEventSessionPrints(shareToken, next);

  let boothId: string | null = null;
  if (isPrismaConnectable()) {
    try {
      const booth = await prisma.photobooth.findUnique({
        where: { publicToken: event.booth.publicToken },
        select: { id: true },
      });
      boothId = booth?.id || null;
    } catch {
      boothId = null;
    }
  }
  await writeDbPrints(shareToken, boothId, next);

  return {
    profile,
    printsRequested: next,
    remaining: Math.max(0, profile.maxPrintsPerSouvenir - next),
    maxPrints: profile.maxPrintsPerSouvenir,
    allowPrint: true,
  };
}

export function quotaResponse(state: PrintQuotaState) {
  return {
    allowPrint: state.allowPrint,
    maxPrints: state.maxPrints,
    printsRequested: state.printsRequested,
    remaining: state.remaining,
    profile: printProfileDto(state.profile),
    note: "Les impressions comptent comme demandes AirPrint — le navigateur ne confirme pas le tirage physique.",
  };
}

export function mergePrintSettings(
  currentRaw: string | null | undefined,
  patch: PrintSettingsInput,
): string {
  const current = parsePrintSettings(currentRaw);
  return JSON.stringify(printSettingsSchema.parse({ ...current, ...patch }));
}
