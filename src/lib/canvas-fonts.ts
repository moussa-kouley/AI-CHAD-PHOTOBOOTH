import "server-only";
import { parse, type Font } from "opentype.js";
import { NOTO_SANS_BOLD_B64, NOTO_SANS_REGULAR_B64 } from "./poster-font-data";

/**
 * Poster text as SVG `<path>` outlines (opentype.js).
 *
 * Sharp on Vercel uses librsvg, which does **not** honor CSS `@font-face`
 * data-URI fonts — every `<text>` glyph becomes tofu (□□□). Outlining
 * glyphs at compose time needs no system fonts at raster time.
 *
 * Font bytes are embedded in `poster-font-data.ts` so the serverless
 * bundle never depends on `outputFileTracingIncludes` / cwd fonts.
 */

function fontFromB64(b64: string): Font {
  const buf = Buffer.from(b64, "base64");
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return parse(ab);
}

let regular: Font | null = null;
let bold: Font | null = null;

function regularFont(): Font {
  if (!regular) regular = fontFromB64(NOTO_SANS_REGULAR_B64);
  return regular;
}

function boldFont(): Font {
  if (!bold) {
    try {
      bold = fontFromB64(NOTO_SANS_BOLD_B64);
    } catch {
      bold = regularFont();
    }
  }
  return bold;
}

export type PosterTextOpts = {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fill: string;
  weight?: 400 | 700;
  letterSpacing?: number;
  /** SVG text-anchor equivalent */
  anchor?: "start" | "middle" | "end";
};

function glyphAdvance(font: Font, ch: string, fontSize: number) {
  const glyph = font.charToGlyph(ch);
  const units = glyph.advanceWidth ?? font.unitsPerEm * 0.5;
  return (units / font.unitsPerEm) * fontSize;
}

function measureWidth(font: Font, text: string, fontSize: number, letterSpacing: number) {
  let width = 0;
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    width += glyphAdvance(font, chars[i]!, fontSize);
    if (i < chars.length - 1) width += letterSpacing;
  }
  return width;
}

/**
 * Returns a single filled `<path>` for the string (no `<text>`, no fonts at SVG parse).
 */
export async function posterTextPath(opts: PosterTextOpts): Promise<string> {
  const {
    text,
    y,
    fontSize,
    fill,
    weight = 400,
    letterSpacing = 0,
    anchor = "start",
  } = opts;
  if (!text) return "";

  const font = weight >= 700 ? boldFont() : regularFont();
  const total = measureWidth(font, text, fontSize, letterSpacing);
  let x = opts.x;
  if (anchor === "middle") x -= total / 2;
  else if (anchor === "end") x -= total;

  const parts: string[] = [];
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const glyph = font.charToGlyph(chars[i]!);
    const pathData = glyph.getPath(x, y, fontSize).toPathData(2);
    if (pathData) parts.push(pathData);
    x += glyphAdvance(font, chars[i]!, fontSize) + letterSpacing;
  }

  if (!parts.length) return "";
  return `<path fill="${fill}" d="${parts.join(" ")}"/>`;
}

/** Advance width for layout helpers (centered pills, etc.). */
export async function posterTextWidth(
  text: string,
  fontSize: number,
  weight: 400 | 700 = 400,
  letterSpacing = 0,
) {
  const font = weight >= 700 ? boldFont() : regularFont();
  return measureWidth(font, text, fontSize, letterSpacing);
}

/** Warm fonts at cold start so first compose doesn't pay parse cost mid-request. */
export async function preloadPosterFonts() {
  regularFont();
  boldFont();
}
