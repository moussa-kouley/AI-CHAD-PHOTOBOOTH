import "server-only";
import { mkdir, readdir, readFile, rename, writeFile } from "fs/promises";
import path from "path";
import { nanoid } from "nanoid";
import { AppError } from "./errors";
import { logger } from "./logger";
import { apiCopy } from "./studio-copy";
import { ensureMediaBucket, mediaBucket, supabaseAdmin } from "./supabase-admin";
import { ephemeralFs, storageRoot } from "./storage";

export type EventGeneration = {
  id: string;
  kind: "photo";
  status: string;
  promptTitle: string;
  promptBody: string;
  inputPath: string | null;
  outputPath: string | null;
  brandedPath: string | null;
  error: string | null;
};

export type EventSessionRecord = {
  id: string;
  shareToken: string;
  status: string;
  email: string | null;
  sourcePath: string | null;
  offlineId: string | null;
  booth: { publicToken: string };
  generations: EventGeneration[];
  /** AirPrint jobs requested for this souvenir (server quota). */
  printsRequested?: number;
};

export function sessionsRoot() {
  return path.join(storageRoot(), "sessions");
}

function sessionFile(token: string) {
  return path.join(sessionsRoot(), `${token}.json`);
}

function offlineFile(offlineId: string) {
  return path.join(sessionsRoot(), "offline", `${offlineId}.json`);
}

function cloudSessionKey(token: string) {
  return `sessions/${token}.json`;
}

function cloudOfflineKey(offlineId: string) {
  return `sessions/offline/${offlineId}.json`;
}

async function writeJsonLocal(file: string, data: unknown) {
  try {
    await mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${nanoid(6)}.tmp`;
    await writeFile(tmp, JSON.stringify(data));
    await rename(tmp, file);
    return true;
  } catch (error) {
    logger.warn({ file, error }, "Local session write failed");
    return false;
  }
}

async function putCloudJson(relative: string, data: unknown) {
  try {
    const supabase = supabaseAdmin();
    if (!supabase) return false;
    await ensureMediaBucket();
    const body = Buffer.from(JSON.stringify(data));
    const { error } = await supabase.storage.from(mediaBucket()).upload(relative, body, {
      contentType: "application/json",
      upsert: true,
    });
    if (error) {
      logger.warn({ relative, message: error.message }, "Cloud session upload failed");
      return false;
    }
    return true;
  } catch (error) {
    logger.warn({ relative, error }, "Cloud session upload failed");
    return false;
  }
}

async function readCloudJson<T>(relative: string): Promise<T | null> {
  try {
    const supabase = supabaseAdmin();
    if (!supabase) return null;
    const { data, error } = await supabase.storage.from(mediaBucket()).download(relative);
    if (error || !data) return null;
    return JSON.parse(await data.text()) as T;
  } catch {
    return null;
  }
}

export async function readEventSession(token: string): Promise<EventSessionRecord | null> {
  try {
    const raw = await readFile(sessionFile(token), "utf8");
    return JSON.parse(raw) as EventSessionRecord;
  } catch {
    return readCloudJson<EventSessionRecord>(cloudSessionKey(token));
  }
}

export async function readEventSessionByOfflineId(offlineId: string): Promise<EventSessionRecord | null> {
  try {
    const pointer = JSON.parse(await readFile(offlineFile(offlineId), "utf8")) as { shareToken?: string };
    if (pointer.shareToken) return readEventSession(pointer.shareToken);
  } catch {
    /* try cloud */
  }
  const cloudPointer = await readCloudJson<{ shareToken?: string }>(cloudOfflineKey(offlineId));
  if (!cloudPointer?.shareToken) return null;
  return readEventSession(cloudPointer.shareToken);
}

async function persistOfflinePointer(offlineId: string, shareToken: string) {
  const payload = { shareToken };
  const localOk = await writeJsonLocal(offlineFile(offlineId), payload);
  const cloudOk = await putCloudJson(cloudOfflineKey(offlineId), payload);
  if (ephemeralFs() && !cloudOk) {
    logger.warn({ offlineId }, "Offline pointer cloud write failed on ephemeral FS");
  }
  return localOk || cloudOk;
}

/** Persist guest session JSON to /tmp (or ./storage) and Supabase. Cloud required on Vercel. */
export async function persistEventSession(record: EventSessionRecord) {
  const localOk = await writeJsonLocal(sessionFile(record.shareToken), record);
  const cloudOk = await putCloudJson(cloudSessionKey(record.shareToken), record);
  if (ephemeralFs()) {
    if (!cloudOk) throw new AppError(503, apiCopy.storageUnavailable, "STORAGE_UNAVAILABLE");
  } else if (!localOk && !cloudOk) {
    throw new AppError(503, apiCopy.storageUnavailable, "STORAGE_UNAVAILABLE");
  }
  if (record.offlineId) {
    await persistOfflinePointer(record.offlineId, record.shareToken);
  }
}

export async function updateEventSessionPrints(token: string, printsRequested: number) {
  const record = await readEventSession(token);
  if (!record) return null;
  const next: EventSessionRecord = { ...record, printsRequested: Math.max(0, printsRequested) };
  await persistEventSession(next);
  return next;
}

/** Local filenames only — Vercel /tmp gallery is best-effort; share pages use token reads. */
export async function listLocalSessionNames() {
  try {
    return await readdir(sessionsRoot());
  } catch {
    return [];
  }
}
