import "server-only";
import { mkdir, readFile, rename, writeFile } from "fs/promises";
import path from "path";
import { nanoid } from "nanoid";
import { mediaBucket, supabaseAdmin } from "./supabase-admin";
import type { EventSessionRecord } from "./event-guest";

const root = path.join(process.cwd(), "storage", "sessions");

function sessionFile(token: string) {
  return path.join(root, `${token}.json`);
}

async function writeJson(file: string, data: unknown) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${nanoid(6)}.tmp`;
  await writeFile(tmp, JSON.stringify(data));
  await rename(tmp, file);
}

async function readCloudSession(token: string): Promise<EventSessionRecord | null> {
  try {
    const supabase = supabaseAdmin();
    if (!supabase) return null;
    const { data, error } = await supabase.storage.from(mediaBucket()).download(`sessions/${token}.json`);
    if (error || !data) return null;
    return JSON.parse(await data.text()) as EventSessionRecord;
  } catch {
    return null;
  }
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

/** Local read used by print quota (avoids circular import with print-settings). */
export async function readEventSession(token: string): Promise<EventSessionRecord | null> {
  try {
    const raw = await readFile(sessionFile(token), "utf8");
    return JSON.parse(raw) as EventSessionRecord;
  } catch {
    return readCloudSession(token);
  }
}

export async function updateEventSessionPrints(token: string, printsRequested: number) {
  const record = await readEventSession(token);
  if (!record) return null;
  const next: EventSessionRecord = { ...record, printsRequested: Math.max(0, printsRequested) };
  await writeJson(sessionFile(token), next);
  putCloudSession(next);
  return next;
}
