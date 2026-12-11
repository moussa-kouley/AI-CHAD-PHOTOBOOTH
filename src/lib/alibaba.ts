import { dashscopeBaseUrl, env, hasAlibabaCredentials } from "./env";
import { logger } from "./logger";
import { AppError } from "./errors";
import { apiCopy } from "./studio-copy";

type TaskStatus = "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED" | "CANCELED" | "UNKNOWN";

const IMAGE_MODELS = [
  env.WAN_IMAGE_MODEL,
  "wan2.7-image",
  "qwen-image-3.0-pro",
].filter((model, index, list) => model && list.indexOf(model) === index && !/^wan2\.6/.test(model) && !model.includes("image-edit"));

const VIDEO_MODELS = [
  env.WAN_VIDEO_MODEL,
  "wan2.7-i2v",
  "wan2.6-i2v-flash",
].filter((model, index, list) => model && list.indexOf(model) === index);

const INTL_HOST = "https://dashscope-intl.aliyuncs.com/api/v1";

function dashscopeHosts() {
  const primary = dashscopeBaseUrl();
  return [...new Set([primary, primary.includes("maas.aliyuncs.com") ? INTL_HOST : ""].filter(Boolean))];
}

function imagePaths(model: string) {
  if (model.includes("image-edit")) return ["/services/aigc/multimodal-generation/generation"];
  return [
    "/services/aigc/image-generation/generation",
    "/services/aigc/multimodal-generation/generation",
  ];
}

function imageSize(model: string) {
  if (/^wan2\.[67]-image/.test(model) || /^qwen-image-[23]/.test(model)) return "1K";
  return "720*1280";
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function providerError(status: number, body: Record<string, unknown>) {
  const code = String(body.code || "PROVIDER_ERROR");
  const message = String(body.message || apiCopy.alibabaFailed);
  const lower = message.toLowerCase();
  if (code === "AccessDenied.Unpurchased" || code === "Arrearage") {
    return new AppError(403, apiCopy.alibabaFailed, "MODEL_UNPURCHASED");
  }
  if (code === "InvalidApiKey") {
    return new AppError(401, apiCopy.badKey, "INVALID_API_KEY");
  }
  if (lower.includes("does not support asynchronous")) {
    return new AppError(400, message, "ASYNC_UNSUPPORTED");
  }
  // image-generation/generation is async-only; missing X-DashScope-Async returns this.
  if (lower.includes("does not support synchronous")) {
    return new AppError(400, message, "SYNC_UNSUPPORTED");
  }
  return new AppError(status >= 400 ? status : 502, message, code);
}

async function dashscopeFetch(path: string, init: RequestInit, asyncMode = false, base = dashscopeBaseUrl()) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${env.DASHSCOPE_API_KEY}`,
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  if (asyncMode) headers["X-DashScope-Async"] = "enable";
  if (env.DASHSCOPE_WORKSPACE_ID && !base.includes("dashscope-intl.aliyuncs.com")) {
    headers["X-DashScope-WorkSpace"] = env.DASHSCOPE_WORKSPACE_ID;
  }

  const response = await fetch(`${base}${path}`, {
    ...init,
    headers,
    signal: AbortSignal.timeout(90_000),
  });

  const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const error = providerError(response.status, body);
    const payload = { status: response.status, body, path, host: new URL(base).host };
    if (error.code === "MODEL_UNPURCHASED" || error.code === "SYNC_UNSUPPORTED" || error.code === "ASYNC_UNSUPPORTED") {
      logger.warn(payload, "DashScope request failed");
    } else {
      logger.error(payload, "DashScope request failed");
    }
    throw error;
  }
  return body;
}

async function pollTask(taskId: string, attempts = 48, base = dashscopeBaseUrl()) {
  for (let i = 0; i < attempts; i += 1) {
    const data = await dashscopeFetch(`/tasks/${taskId}`, { method: "GET" }, false, base);
    const output = data.output as { task_status?: TaskStatus; message?: string } | undefined;
    const status = output?.task_status;
    if (status === "SUCCEEDED") return data;
    if (status === "FAILED" || status === "CANCELED") {
      throw new AppError(502, output?.message || String(data.message || apiCopy.genFailed), "PROVIDER_FAILED");
    }
    await sleep(i < 8 ? 400 : Math.min(900 + i * 80, 1600));
  }
  throw new AppError(504, apiCopy.genTimeout, "PROVIDER_TIMEOUT");
}

function extractImageUrl(data: Record<string, unknown>) {
  const output = data.output as { choices?: Array<{ message?: { content?: Array<{ image?: string }> } }>; results?: Array<{ url?: string }> } | undefined;
  return output?.choices?.[0]?.message?.content?.find((item) => item.image)?.image || output?.results?.[0]?.url;
}

function extractVideoUrl(data: Record<string, unknown>) {
  const output = data.output as { video_url?: string; results?: Array<{ url?: string }> } | undefined;
  return output?.video_url || output?.results?.[0]?.url;
}

function isUnpurchased(error: unknown) {
  return error instanceof AppError && error.code === "MODEL_UNPURCHASED";
}

function isAsyncUnsupported(error: unknown) {
  return error instanceof AppError && error.code === "ASYNC_UNSUPPORTED";
}

function isSyncUnsupported(error: unknown) {
  return error instanceof AppError && error.code === "SYNC_UNSUPPORTED";
}

function isWrongEndpoint(error: unknown) {
  if (!(error instanceof AppError)) return false;
  const message = error.message.toLowerCase();
  return error.code === "InvalidParameter" && /url error|model not exist|does not support/.test(message);
}

function prefersAsyncPath(path: string) {
  return path.includes("/image-generation/") || path.includes("/video-generation/");
}

async function generateOnce(path: string, body: unknown, preferAsync: boolean, base = dashscopeBaseUrl()) {
  const modes = preferAsync ? [true, false] : [false, true];
  let lastError: unknown;
  for (const asyncMode of modes) {
    try {
      return await dashscopeFetch(path, { method: "POST", body: JSON.stringify(body) }, asyncMode, base);
    } catch (error) {
      lastError = error;
      if (isAsyncUnsupported(error) && asyncMode) {
        logger.warn({ path }, "Async not supported, retrying synchronously");
        continue;
      }
      if (isSyncUnsupported(error) && !asyncMode) {
        logger.warn({ path }, "Sync not supported, retrying asynchronously");
        continue;
      }
      throw error;
    }
  }
  throw lastError instanceof Error ? lastError : new AppError(502, apiCopy.alibabaFailed, "PROVIDER_ERROR");
}

const HEADROOM =
  "HIGHEST PRIORITY — PHOTO IDENTITY: The guest photo is the source of truth for WHO is in the picture. Keep the exact same people, same count, same ages, same face geometry (eyes, nose, mouth, jaw, brows), same skin tone, same ethnicity, same hairline. Do NOT invent, clone, add, remove, or replace anyone. Do NOT copy faces from any other image. Do NOT beautify into another person. Only change clothes and the background place. Keep pose and framing close to the guest photo. Natural skin texture. Guests large in frame, clear headroom, no cropped heads.";

const TAIL_CAST =
  "END CHECK: before finishing, count faces in the guest photo again. Output must have that same count only. Solo guest → solo portrait. Do not add a second person in regional dress. Empty desert / village background with no extra humans.";

export async function generateAiPhoto(imageUrl: string, prompt: string, sceneUrl?: string | null) {
  if (!hasAlibabaCredentials()) {
    return { mode: "demo" as const, url: imageUrl };
  }

  // Guest photo FIRST so the model anchors identity on the real people.
  const content: Array<{ image?: string; text?: string }> = [{ image: imageUrl }];
  if (sceneUrl) content.push({ image: sceneUrl });
  content.push({
    text: sceneUrl
      ? `${HEADROOM} Image 1 = REAL guest photo (identity lock — preserve these faces exactly). Image 2 = blurred place/wardrobe colour mood ONLY — it may contain strangers: IGNORE every person in image 2, never copy their faces or body. Edit image 1 only: new clothes + new background. ${prompt} ${TAIL_CAST}`
      : `${HEADROOM} This image is the guest photo. Preserve these exact faces. Change clothes and place only — do not reinvent who is in the picture. ${prompt} ${TAIL_CAST}`,
  });

  let lastError: unknown;
  for (const base of dashscopeHosts()) {
    for (const model of IMAGE_MODELS) {
      let denied = false;
      for (const path of imagePaths(model)) {
        try {
          const created = await generateOnce(
            path,
            {
              model,
              input: {
                messages: [
                  {
                    role: "user",
                    content,
                  },
                ],
              },
              parameters: {
                size: imageSize(model),
                n: 1,
                watermark: false,
                ...(model.startsWith("wan2.7") ? { thinking_mode: false } : {}),
              },
            },
            prefersAsyncPath(path),
            base,
          );

          const taskId = (created.output as { task_id?: string } | undefined)?.task_id;
          const finished = taskId ? await pollTask(taskId, 48, base) : created;
          const url = extractImageUrl(finished);
          if (!url) throw new AppError(502, apiCopy.noImage, "EMPTY_IMAGE");
          logger.info({ model, path, host: new URL(base).host }, "AI photo generated");
          return { mode: "alibaba" as const, url, model };
        } catch (error) {
          lastError = error;
          if (isUnpurchased(error)) {
            logger.warn({ model, path, host: new URL(base).host }, "Image model not purchased, trying next");
            denied = true;
            break;
          }
          if (isWrongEndpoint(error) || isSyncUnsupported(error) || isAsyncUnsupported(error)) {
            logger.warn({ model, path, host: new URL(base).host }, "Image endpoint mismatch, trying next");
            continue;
          }
          if (error instanceof AppError && error.code === "INVALID_API_KEY") throw error;
          throw error;
        }
      }
      if (denied && base !== dashscopeHosts()[0]) break;
    }
  }

  logger.warn({ lastCode: lastError instanceof AppError ? lastError.code : "unknown" }, "No purchased image model, using guest still");
  return { mode: "demo" as const, url: imageUrl };
}

export async function generateAiVideo(imageUrl: string, prompt: string) {
  if (!hasAlibabaCredentials()) {
    return { mode: "demo" as const, url: null };
  }

  let lastError: unknown;
  for (const model of VIDEO_MODELS) {
    try {
      const created = await generateOnce(
        "/services/aigc/video-generation/video-synthesis",
        {
          model,
          input: {
            prompt,
            media: [{ type: "first_frame", url: imageUrl }],
          },
          parameters: { resolution: "720P", duration: 4, watermark: false },
        },
        true,
      );

      const taskId = (created.output as { task_id?: string } | undefined)?.task_id;
      const finished = taskId ? await pollTask(taskId, 40) : created;
      const url = extractVideoUrl(finished);
      if (!url) throw new AppError(502, apiCopy.noVideo, "EMPTY_VIDEO");
      logger.info({ model, resolution: "720P" }, "AI video generated");
      return { mode: "alibaba" as const, url, model };
    } catch (error) {
      lastError = error;
      if (isUnpurchased(error)) {
        logger.warn({ model }, "Video model not purchased, trying next");
        continue;
      }
      throw error;
    }
  }

  throw lastError instanceof AppError
    ? lastError
    : new AppError(403, apiCopy.noVideoModel, "MODEL_UNPURCHASED");
}

export async function downloadProviderFile(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new AppError(502, apiCopy.downloadFailed, "DOWNLOAD_FAILED");
  return Buffer.from(await response.arrayBuffer());
}
