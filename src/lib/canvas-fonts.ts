import "server-only";
import { readFile } from "fs/promises";
import path from "path";

/**
 * Bundled TTFs for Sharp/librsvg SVG text.
 * Vercel/serverless images have no Helvetica/Arial/Georgia — without an
 * embedded @font-face, every glyph becomes tofu (□□□).
 *
 * Base64 embed is required when Sharp parses SVG from a Buffer.
 * Regular + Bold latin subsets keep SVG payloads small while print titles read strong.
 */
const FONT_DIR = path.join(process.cwd(), "assets/fonts");
const REGULAR = path.join(FONT_DIR, "NotoSans-Regular.ttf");
const BOLD = path.join(FONT_DIR, "NotoSans-Bold.ttf");

export const POSTER_FONT_FAMILY = "PosterSans";

let faceCssPromise: Promise<string> | null = null;

async function faceRule(filePath: string, weight: number) {
  const b64 = (await readFile(filePath)).toString("base64");
  return `@font-face{font-family:'${POSTER_FONT_FAMILY}';src:url('data:font/ttf;base64,${b64}') format('truetype');font-weight:${weight};font-style:normal;}`;
}

/** CSS `@font-face` rules to inject inside SVG `<defs><style>…</style></defs>`. */
export async function posterFontFaceCss() {
  if (!faceCssPromise) {
    faceCssPromise = (async () => {
      const faces = [await faceRule(REGULAR, 400)];
      try {
        faces.push(await faceRule(BOLD, 700));
      } catch {
        // Fall back: register Regular as 700 so glyphs still paint.
        faces.push(await faceRule(REGULAR, 700));
      }
      return faces.join("");
    })().catch((err) => {
      faceCssPromise = null;
      throw err;
    });
  }
  return faceCssPromise;
}

export function posterFontAttrs(weight: 400 | 700 = 400) {
  return `font-family="${POSTER_FONT_FAMILY}, Helvetica, Arial, sans-serif" font-weight="${weight}"`;
}
