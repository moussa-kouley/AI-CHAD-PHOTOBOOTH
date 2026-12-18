import { nanoid } from "nanoid";
import { generateAiPhoto, downloadProviderFile } from "./alibaba";
import { composeBrandedStill, parseBrand } from "./branding";
import { env } from "./env";
import { AppError } from "./errors";
import {
  audienceDirective,
  parseDaryAudience,
  resolveGroupKind,
  type DaryAudience,
  type DaryGroupKind,
} from "./dary-audience";
import {
  EVENT_PUBLIC_TOKEN,
  eventTemplateByLook,
  isChadianWardrobeLook,
  isFrameOnlyLook,
} from "./dary-agenda";
import { enhanceGuestStill } from "./enhance-still";
import {
  IGF_BRAND_JSON,
  igfTemplateByLook,
  isIgfFrameOnlyLook,
  isIgfLook,
  isIgfToken,
} from "./igf-agenda";
import { logger } from "./logger";
import { resolveLooksLocal } from "./looks";
import { readStored, saveBuffer, saveUpload } from "./storage";
import { moodOnlyStyleDataUrl, toPortraitStill, wanWorkingCopy } from "./scene-ref";
import { serializeSession } from "./session-dto";
import { apiCopy } from "./studio-copy";
import { isPrismaConnectable } from "./db-ready";
import { creditCost, refundCredits, spendCredits } from "./credits";
import { ensureEventBooth } from "./event-booth";
import {
  listLocalSessionNames,
  persistEventSession,
  readEventSession,
  readEventSessionByOfflineId,
  type EventGeneration,
  type EventSessionRecord,
} from "./event-session-store";

export type { EventGeneration, EventSessionRecord };
export { readEventSession, readEventSessionByOfflineId };

const EVENT_BRAND = parseBrand(
  JSON.stringify({
    frame: "poster",
    eventName: "Festival DARY",
    subtitle: "8e édition · N’Djamena",
    primary: "#E4A04A",
    showTitle: true,
  }),
);

const IGF_BRAND = parseBrand(IGF_BRAND_JSON);

async function transformLook(
  look: { title: string; body: string },
  sourcePath: string,
  shareToken: string,
  generationId: string,
  audience?: DaryAudience | null,
  groupKind?: DaryGroupKind | null,
  boothPublicToken = EVENT_PUBLIC_TOKEN,
) {
  let outputPath = sourcePath;
  const igf = isIgfToken(boothPublicToken) || isIgfLook(look.title);

  if (igf && isIgfFrameOnlyLook(look.title)) {
    outputPath = (await saveBuffer(await enhanceGuestStill(await readStored(sourcePath)), "outputs", "jpg")).relative;
    logger.info({ look: look.title }, "IGF exact-photo look — enhanced original, no generative pass");
  } else if (!isFrameOnlyLook(look.title)) {
    const guest = await wanWorkingCopy(await readStored(sourcePath));
    const template = eventTemplateByLook(look.title);
    const chadian = isChadianWardrobeLook(look.title);
    const identityCritical =
      igf || chadian || audience === "group" || audience === "kids" || audience === "women" || audience === "men";
    // Sample covers show other people and steal identity. For DARY/region/audience looks
    // use text wardrobe + place only (no style image). Optional blurred mood for other packs.
    let scene: string | null = null;
    if (!identityCritical && template?.cover) {
      scene = await moodOnlyStyleDataUrl(template.cover);
    }
    const who = audience ? audienceDirective(audience, groupKind) : "";
    const preserve =
      " PRESERVE UPLOAD (critical): same people as the guest photo only — same count, same faces, same skin. Keep pose close. Change clothes and background place only. NEVER copy people from examples. NEVER invent a partner, child, elder, or crowd because the region catalog mentions men and women. Solo upload = solo output. Wardrobe is secondary to identity and cast count.";
    const wardrobeFill = igf
      ? `${preserve} IGF 2026 Nairobi souvenir. Dress ONLY the guest(s) already in the photo with THIS look’s garments for their gender — ignore the other gender catalog line. Respectful, real cuts, festive but professional. Large in frame, clear headroom. No logos. No text.`
      : chadian
      ? audience === "kids"
        ? `${preserve} Festival DARY kids souvenir. Same child faces and ages only — never invent siblings. Apply THIS look’s kid wardrobe colours lightly over the same children. Chad flag accents blue/yellow/red only. Large in frame, clear headroom. No logos. No text.`
        : audience === "group"
          ? `${preserve} Festival DARY group souvenir. Dress each person already present with authentic clothes for THIS exact region — keep every face identical to the upload. Only dress children if children are already in the photo. Do not pad the group with invented people. Regional dress must not replace faces. Blue/yellow/red embroidery accents only. No logos. No text.`
          : `${preserve} Festival DARY souvenir. Dress ONLY the guest(s) already in the photo with THIS look’s UNIQUE garment family for their gender — ignore the other gender catalog line. Real Chadian cuts only. Blue/yellow/red embroidery accents only — never paint a flag. Large in frame, clear headroom. No logos. No text.`
      : `${preserve} Follow the look wardrobe and place in the prompt — do not force Chadian clothes unless asked. Photoreal. No logos. No readable text.`;
    // Cast rules last: models overweight trailing instructions; region catalogs mention men+women and otherwise invent pairs.
    const castTail =
      " LAST RULE: output person-count MUST equal guest-photo person-count. Borkou/Tibesti/region looks are clothes+place on the uploaded cast only — never a multi-person tourism scene.";
    const result = await generateAiPhoto(guest, `${look.body} ${who} ${wardrobeFill} ${castTail}`, scene);
    if (result.mode === "alibaba") {
      const file = await downloadProviderFile(result.url);
      outputPath = (await saveBuffer(await toPortraitStill(file), "outputs", "jpg")).relative;
    } else {
      logger.warn({ look: look.title }, "Wan image unavailable, composing guest into the DARY frame");
      outputPath = (await saveBuffer(await toPortraitStill(await readStored(sourcePath)), "outputs", "jpg")).relative;
    }
  } else {
    outputPath = (await saveBuffer(await toPortraitStill(await readStored(sourcePath)), "outputs", "jpg")).relative;
    logger.info({ look: look.title }, "Frame-only look — original photo kept");
  }

  const shareUrl = `${env.APP_URL.replace(/\/$/, "")}/s/${shareToken}/keep/${generationId}`;
  const regionLabel = (igf ? igfTemplateByLook(look.title) : eventTemplateByLook(look.title))?.title || look.title;
  const { getBoothPrintProfileByToken } = await import("./print-settings");
  const printProfile = await getBoothPrintProfileByToken(boothPublicToken);
  const branded = await composeBrandedStill(await readStored(outputPath), igf ? IGF_BRAND : EVENT_BRAND, shareUrl, {
    themeTitle: regionLabel,
    printProfile,
  });
  const brandedPath = (await saveBuffer(branded, "outputs", "jpg")).relative;
  return { outputPath, brandedPath };
}

export async function createEventGuestSession(input: {
  photo: File;
  promptIds: string[];
  email?: string;
  offlineId?: string;
  boothToken?: string;
  audience?: string;
  groupKind?: string;
}) {
  if (input.offlineId) {
    const replay = await readEventSessionByOfflineId(input.offlineId);
    if (replay) return serializeSession(replay);
  }

  const audience = parseDaryAudience(input.audience);
  const groupKind = resolveGroupKind(audience, input.groupKind);
  const looks = resolveLooksLocal(input.promptIds).slice(0, 3);
  if (!looks.length) throw new AppError(400, apiCopy.unknownStyle, "BAD_PROMPT");

  const upload = await saveUpload(input.photo, "uploads");
  const shareToken = nanoid(18);
  const sessionId = nanoid(16);
  const generations: EventGeneration[] = looks.map((look) => ({
    id: nanoid(16),
    kind: "photo",
    status: "running",
    promptTitle: look.title,
    promptBody: look.body,
    inputPath: upload.relative,
    outputPath: null,
    brandedPath: null,
    error: null,
  }));

  const record: EventSessionRecord = {
    id: sessionId,
    shareToken,
    status: "queued",
    email: input.email || null,
    sourcePath: upload.relative,
    offlineId: input.offlineId || null,
    booth: { publicToken: input.boothToken || EVENT_PUBLIC_TOKEN },
    generations,
  };
  await persistEventSession(record);
  logger.info(
    { shareToken, audience, groupKind, looks: looks.map((look) => look.title) },
    "Event guest transform started",
  );

  let workspaceId: string | null = null;
  if (isPrismaConnectable()) {
    try {
      const booth = await ensureEventBooth(input.boothToken);
      workspaceId = booth.workspaceId;
      await spendCredits(
        booth.workspaceId,
        creditCost("photo") * looks.length,
        "event_guest_photos",
        shareToken,
      );
    } catch (error) {
      if (error instanceof AppError && error.code === "NO_CREDITS") throw error;
      logger.warn({ err: error }, "Credit spend skipped (DB/feature)");
    }
  }

  for (const [index, look] of looks.entries()) {
    const generation = record.generations[index];
    try {
      const done = await transformLook(
        look,
        upload.relative,
        shareToken,
        generation.id,
        audience,
        groupKind,
        input.boothToken || EVENT_PUBLIC_TOKEN,
      );
      generation.status = "ready";
      generation.outputPath = done.outputPath;
      generation.brandedPath = done.brandedPath;
      generation.error = null;
      record.status = "photo_ready";
      await persistEventSession(record);
    } catch (error) {
      const message = error instanceof Error ? error.message : apiCopy.jobFailed;
      logger.error({ shareToken, look: look.title, message }, "Event guest transform failed");
      generation.status = "failed";
      generation.error = message;
      await persistEventSession(record);
      if (workspaceId && isPrismaConnectable()) {
        try {
          await refundCredits(workspaceId, creditCost("photo"), "event_guest_refund", generation.id);
        } catch {
          /* ignore refund failures */
        }
      }
    }
  }

  if (record.generations.every((item) => item.status === "failed")) {
    record.status = "failed";
    await persistEventSession(record);
    throw new AppError(502, record.generations[0]?.error || apiCopy.jobFailed, "TRANSFORM_FAILED");
  }

  record.status = "complete";
  await persistEventSession(record);
  return serializeSession(record);
}

export async function listLocalGallery(boothToken?: string) {
  const names = await listLocalSessionNames();
  const photos: Array<{ id: string; image: string; title: string; sharePath: string; createdAt: number }> = [];
  for (const name of names) {
    if (!name.endsWith(".json")) continue;
    const record = await readEventSession(name.slice(0, -5));
    if (!record) continue;
    if (boothToken && record.booth.publicToken !== boothToken) continue;
    for (const item of record.generations) {
      const still = item.brandedPath || item.outputPath;
      if (item.kind !== "photo" || item.status !== "ready" || !still) continue;
      photos.push({
        id: item.id,
        image: `/api/media/${still}`,
        title: item.promptTitle,
        sharePath: `/s/${record.shareToken}`,
        createdAt: 0,
      });
    }
  }
  return photos;
}

