import "server-only";
import { readdir } from "fs/promises";
import path from "path";
import { composeBrandedStill, parseBrand } from "./branding";
import { env } from "./env";
import { stampBoothPrints } from "./jobs";
import { getBoothPrintProfile } from "./print-settings";
import { readStored, saveBuffer } from "./storage";
import { logger } from "./logger";
import type { EventSessionRecord } from "./event-guest";
import { readEventSession } from "./event-guest-print";
import { mkdir, rename, writeFile } from "fs/promises";
import { nanoid } from "nanoid";
import { mediaBucket, supabaseAdmin } from "./supabase-admin";

const root = path.join(process.cwd(), "storage", "sessions");

async function writeJson(file: string, data: unknown) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${nanoid(6)}.tmp`;
  await writeFile(tmp, JSON.stringify(data));
  await rename(tmp, file);
}

function putCloudSession(record: EventSessionRecord) {
  const supabase = supabaseAdmin();
  if (!supabase) return;
  const body = Buffer.from(JSON.stringify(record));
  void supabase.storage.from(mediaBucket()).upload(`sessions/${record.shareToken}.json`, body, {
    contentType: "application/json",
    upsert: true,
  });
}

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

  let names: string[] = [];
  try {
    names = await readdir(root);
  } catch {
    names = [];
  }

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
      await writeJson(path.join(root, name), record);
      putCloudSession(record);
      eventCount += 1;
    }
  }

  return { prismaAttempted: prismaCount, eventSessions: eventCount, printProfile };
}
