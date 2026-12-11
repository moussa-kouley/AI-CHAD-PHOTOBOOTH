import "server-only";
import { composeBrandedStill, parseBrand } from "./branding";
import { env } from "./env";
import { stampBoothPrints } from "./jobs";
import { getBoothPrintProfile } from "./print-settings";
import { readStored, saveBuffer } from "./storage";
import { logger } from "./logger";
import {
  listLocalSessionNames,
  persistEventSession,
  readEventSession,
} from "./event-session-store";

/**
 * Re-compose branded stills for a booth at the current print profile size.
 * Covers Prisma generations + local/cloud event session JSON (DARY path).
 */
export async function restampBoothSouvenirs(
  booth: { id: string; publicToken: string; brand: string; printSettings?: string | null },
  limit = 24,
) {
  const printProfile = await getBoothPrintProfile(booth);
  const brand = parseBrand(booth.brand);
  let prismaCount = 0;
  let eventCount = 0;

  try {
    await stampBoothPrints(booth.id, limit);
    prismaCount = limit;
  } catch (error) {
    logger.warn({ err: error, boothId: booth.id }, "Prisma restamp skipped");
  }

  const names = await listLocalSessionNames();

  for (const name of names) {
    if (eventCount >= limit) break;
    if (!name.endsWith(".json")) continue;
    const token = name.slice(0, -5);
    const record = await readEventSession(token);
    if (!record || record.booth.publicToken !== booth.publicToken) continue;

    let changed = false;
    for (const generation of record.generations) {
      if (generation.kind !== "photo" || generation.status !== "ready" || !generation.outputPath) continue;
      try {
        const shareUrl = `${env.APP_URL.replace(/\/$/, "")}/s/${record.shareToken}/keep/${generation.id}`;
        const branded = await composeBrandedStill(await readStored(generation.outputPath), brand, shareUrl, {
          themeTitle: generation.promptTitle,
          printProfile,
        });
        generation.brandedPath = (await saveBuffer(branded, "outputs", "jpg")).relative;
        changed = true;
      } catch (error) {
        logger.warn({ err: error, token, generationId: generation.id }, "Event restamp failed");
      }
    }

    if (changed) {
      await persistEventSession(record);
      eventCount += 1;
    }
  }

  return { prismaAttempted: prismaCount, eventSessions: eventCount, printProfile };
}
