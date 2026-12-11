import { randomUUID } from "crypto";
import { mkdir, writeFile, readFile } from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { AppError } from "./errors";
import { apiCopy } from "./studio-copy";
import { logger } from "./logger";
import { preserveGuestUpload } from "./guest-still";
import { ensureMediaBucket, mediaBucket, supabaseAdmin } from "./supabase-admin";

const MAX_UPLOAD_BYTES = 24 * 1024 * 1024;

const allowed = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

/** True when the filesystem is ephemeral (Vercel/Lambda). Local /tmp is staging only. */
export function ephemeralFs() {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

/** Writable root: /tmp on Vercel/Lambda (cwd is read-only), else ./storage. */
export function storageRoot() {
  if (ephemeralFs()) {
    return path.join(tmpdir(), "ai-photobooth-storage");
  }
  return path.join(process.cwd(), "storage");
}

/** Alias — prefer this name in new call sites. */
export const getStorageRoot = storageRoot;

function mimeForExt(ext: string) {
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "mp4") return "video/mp4";
  return "image/jpeg";
}

async function putCloud(relative: string, buffer: Buffer, mime: string) {
  try {
    const supabase = supabaseAdmin();
    if (!supabase) return false;
    await ensureMediaBucket();
    const { error } = await supabase.storage.from(mediaBucket()).upload(relative, buffer, {
      contentType: mime,
      upsert: true,
    });
    if (error) {
      logger.warn({ relative, message: error.message }, "Cloud upload failed");
      return false;
    }
    return true;
  } catch (error) {
    logger.warn({ relative, error }, "Cloud upload failed");
    return false;
  }
}

async function getCloud(relative: string) {
  const supabase = supabaseAdmin();
  if (!supabase) return null;
  const { data, error } = await supabase.storage.from(mediaBucket()).download(relative);
  if (error || !data) return null;
  return Buffer.from(await data.arrayBuffer());
}

async function writeLocal(relative: string, buffer: Buffer) {
  const full = resolveStored(relative);
  try {
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, buffer);
    return true;
  } catch (error) {
    logger.warn({ relative, error }, "Local storage write failed");
    return false;
  }
}

async function persistFile(relative: string, buffer: Buffer, mime: string) {
  const localOk = await writeLocal(relative, buffer);
  const cloudOk = await putCloud(relative, buffer, mime);
  // On Vercel, /tmp dies with the instance — cloud is the source of truth.
  if (ephemeralFs()) {
    if (!cloudOk) {
      throw new AppError(503, apiCopy.storageUnavailable, "STORAGE_UNAVAILABLE");
    }
    return resolveStored(relative);
  }
  if (!localOk && !cloudOk) {
    throw new AppError(503, apiCopy.storageUnavailable, "STORAGE_UNAVAILABLE");
  }
  return resolveStored(relative);
}

export async function saveUpload(file: File, folder: "uploads" | "outputs") {
  const type = file.type === "image/jpg" ? "image/jpeg" : file.type;
  if (!allowed.has(type)) {
    throw new AppError(400, apiCopy.jpegOnly, "INVALID_FILE");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new AppError(400, apiCopy.fileTooLarge, "FILE_TOO_LARGE");
  }

  const kept = await preserveGuestUpload(Buffer.from(await file.arrayBuffer()), type || "image/jpeg");
  const ext = kept.mime === "image/png" ? "png" : kept.mime === "image/webp" ? "webp" : "jpg";
  const name = `${randomUUID()}.${ext}`;
  const relative = `${folder}/${name}`;
  const full = await persistFile(relative, kept.buffer, kept.mime);
  return { relative, full, mime: kept.mime, bytes: kept.buffer.length };
}

export async function saveBuffer(buffer: Buffer, folder: "uploads" | "outputs", ext: "png" | "jpg" | "webp" | "mp4") {
  const name = `${randomUUID()}.${ext}`;
  const relative = `${folder}/${name}`;
  const mime = mimeForExt(ext);
  const full = await persistFile(relative, buffer, mime);
  return { relative, full };
}

export function resolveStored(relative: string) {
  const root = storageRoot();
  const normalized = path.normalize(relative).replace(/^(\.\.(\/|\\|$))+/, "");
  const full = path.join(root, normalized);
  if (!full.startsWith(root)) throw new AppError(400, apiCopy.badPath, "BAD_PATH");
  return full;
}

export async function readStored(relative: string) {
  // Prefer cloud on ephemeral FS so a warm /tmp miss still serves share/media pages.
  if (ephemeralFs()) {
    const cloud = await getCloud(relative);
    if (cloud) return cloud;
  }
  try {
    return await readFile(resolveStored(relative));
  } catch {
    const cloud = await getCloud(relative);
    if (cloud) return cloud;
    throw new AppError(404, apiCopy.badPath, "MISSING_FILE");
  }
}

export async function storedDataUrl(relative: string) {
  const buffer = await readStored(relative);
  const ext = path.extname(relative).toLowerCase();
  const mime = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : ext === ".mp4" ? "video/mp4" : "image/jpeg";
  return `data:${mime};base64,${buffer.toString("base64")}`;
}

export function publicMediaUrl(relative: string | null | undefined) {
  if (!relative) return null;
  return `/api/media/${relative}`;
}
