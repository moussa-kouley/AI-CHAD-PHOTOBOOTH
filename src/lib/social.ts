import { ACTIVE_PRINT_PROFILE } from "./print-profile";

/** Framed export / AirPrint canvas — driven by active print profile (SELPHY 4×6 by default). */
export const SOCIAL_W = ACTIVE_PRINT_PROFILE.widthPx;
export const SOCIAL_H = ACTIVE_PRINT_PROFILE.heightPx;
export const SOCIAL_RATIO = SOCIAL_W / SOCIAL_H;
export const SOCIAL_FILENAME = "chad-ai-portrait.jpg";
export const FILM_FILENAME = "chad-ai-film.mp4";

export function keepPortraitPath(shareToken: string, generationId: string) {
  return `/s/${shareToken}/keep/${generationId}`;
}

export function souvenirFilename(ext: string, given?: string | null) {
  const clean = (given || "").split(/[/\\]/).pop() || "";
  const safe = clean.replace(/[^\w.-]/g, "");
  const lower = safe.toLowerCase();
  const house = lower.startsWith("chad") || lower.startsWith("lumen");
  if (ext === ".mp4") return house && lower.endsWith(".mp4") ? safe : FILM_FILENAME;
  if (house && /\.jpe?g$/i.test(safe)) return safe.replace(/\.jpeg$/i, ".jpg");
  return SOCIAL_FILENAME;
}
