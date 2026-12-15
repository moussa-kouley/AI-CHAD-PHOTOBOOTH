import { PROMPT_RENAMES, SYSTEM_PROMPTS } from "./prompts";

export type Look = {
  title: string;
  body: string;
  videoHint: string;
};

function resolvePromptByTitle(id: string) {
  const trimmed = id.trim();
  if (!trimmed) return undefined;
  const needle = trimmed.toLowerCase();
  const direct = SYSTEM_PROMPTS.find((prompt) => prompt.title.toLowerCase() === needle);
  if (direct) return direct;
  // Prefer live titles; only remap when the old key is no longer a prompt title
  // (avoids Lagos/Tokyo/Paris aliases colliding with current Africa/World looks).
  const renamed = PROMPT_RENAMES[trimmed];
  if (!renamed) return undefined;
  return SYSTEM_PROMPTS.find((prompt) => prompt.title.toLowerCase() === renamed.toLowerCase());
}

export function resolveLooksLocal(ids: string[]): Look[] {
  const unique = [...new Set(ids.map((item) => item.trim()).filter(Boolean))];
  return unique
    .map((id) => resolvePromptByTitle(id))
    .filter((prompt): prompt is (typeof SYSTEM_PROMPTS)[number] => Boolean(prompt))
    .map((prompt) => ({
      title: prompt.title,
      body: prompt.body,
      videoHint: prompt.videoHint,
    }));
}
