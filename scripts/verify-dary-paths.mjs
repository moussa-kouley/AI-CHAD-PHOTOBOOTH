/**
 * Local smoke: Dary plate text as SVG paths (opentype) → sharp.
 * Mirrors src/lib/canvas-fonts.ts + dary-poster plate text.
 * Writes storage/outputs/dary-path-verify.jpg
 */
import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";
import sharp from "sharp";
import QRCode from "qrcode";
import opentype from "opentype.js";

const W = 1200;
const H = 1800;
const YELLOW = "#F5C518";
const YELLOW_DEEP = "#E8B40E";
const NAVY = "#1A3A8F";
const RED = "#C1272D";
const IVORY = "#FFF8E7";
const INK = "#0B1B4A";
const HOLE = { left: 0.17, top: 0.195, width: 0.66, height: 0.66 };
const LOGO = { left: 0.38, top: 0.018, width: 0.24 };
const QR = { size: 0.1, right: 0.055, bottom: 0.032 };

function loadFont(file) {
  const buf = readFileSyncCached(file);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return opentype.parse(ab);
}

import { readFileSync } from "fs";
function readFileSyncCached(file) {
  return readFileSync(path.join(process.cwd(), "assets/fonts", file));
}

const regular = loadFont("NotoSans-Regular.ttf");
const bold = loadFont("NotoSans-Bold.ttf");

function measureWidth(font, text, fontSize, letterSpacing) {
  const scale = fontSize / font.unitsPerEm;
  let width = 0;
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    width += font.charToGlyph(chars[i]).advanceWidth * scale;
    if (i < chars.length - 1) width += letterSpacing;
  }
  return width;
}

function textPath({ text, x: startX, y, fontSize, fill, weight = 400, letterSpacing = 0, anchor = "start" }) {
  const font = weight >= 700 ? bold : regular;
  const scale = fontSize / font.unitsPerEm;
  const total = measureWidth(font, text, fontSize, letterSpacing);
  let x = startX;
  if (anchor === "middle") x -= total / 2;
  else if (anchor === "end") x -= total;
  const parts = [];
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const glyph = font.charToGlyph(chars[i]);
    const d = glyph.getPath(x, y, fontSize).toPathData(2);
    if (d) parts.push(d);
    x += glyph.advanceWidth * scale + letterSpacing;
  }
  return `<path fill="${fill}" d="${parts.join(" ")}"/>`;
}

const photo = await readFile("public/themes/dary/tibesti.jpg");
const brandFile = await readFile("public/brand/dary-festival.jpg");

const left = Math.round(HOLE.left * W);
const top = Math.round(HOLE.top * H);
const holeW = Math.round(HOLE.width * W);
const holeH = Math.round(HOLE.height * H);
const logoW = Math.round(LOGO.width * W);
const logoLeft = Math.round(LOGO.left * W);
const logoTop = Math.round(LOGO.top * H);
const qrSize = Math.round(QR.size * W);
const qrLeft = Math.round(W - QR.right * W - qrSize);
const qrTop = Math.round(H - QR.bottom * H - qrSize);
const footerY = qrTop;
const matte = 18;
const outer = 8;
const captionFont = Math.max(9, Math.round(logoW * 0.055));
const caption = "logo à titre d'exemple";
const labelW = measureWidth(bold, caption, captionFont, 0.4);
const approxW = Math.round(labelW + captionFont * 1.1);
const pillH = Math.round(captionFont + captionFont * 0.56);
const cx = logoLeft + logoW / 2;
const cy = logoTop + logoW + Math.round(captionFont * 0.35);
const pillX = Math.round(cx - approxW / 2);
const pillY = cy - captionFont + Math.round(captionFont * 0.05);

const placePath = textPath({ text: "Tibesti", x: 52, y: footerY + 36, fontSize: 36, fill: INK, weight: 700, letterSpacing: 0.5 });
const datesPath = textPath({
  text: "19 DÉC 2026 – 3 JAN 2027",
  x: 52,
  y: footerY + 68,
  fontSize: 22,
  fill: NAVY,
  weight: 700,
  letterSpacing: 1.5,
});
const tagPath = textPath({
  text: "Notre Pays, nos merveilles · 8e édition",
  x: 52,
  y: footerY + 96,
  fontSize: 18,
  fill: RED,
  weight: 400,
  letterSpacing: 0.8,
});
const scanPath = textPath({
  text: "SCANNEZ",
  x: qrLeft + qrSize / 2,
  y: footerY + qrSize + 22,
  fontSize: 15,
  fill: NAVY,
  weight: 700,
  letterSpacing: 2.2,
  anchor: "middle",
});
const captionPath = textPath({
  text: caption,
  x: cx,
  y: cy + Math.round(captionFont * 0.35),
  fontSize: captionFont,
  fill: "#122868",
  weight: 700,
  letterSpacing: 0.4,
  anchor: "middle",
});

if (!placePath.includes("d=") || placePath.includes("<text")) {
  throw new Error("path outline failed");
}
console.log("outlined paths ok");

const plate = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="${YELLOW}"/>
  <rect x="0" y="0" width="${W}" height="14" fill="${NAVY}"/>
  <rect x="0" y="14" width="${W}" height="8" fill="${RED}"/>
  <rect x="0" y="${H - 22}" width="${W}" height="8" fill="${RED}"/>
  <rect x="0" y="${H - 14}" width="${W}" height="14" fill="${NAVY}"/>
  <rect x="${left - matte - outer}" y="${top - matte - outer}" width="${holeW + (matte + outer) * 2}" height="${holeH + (matte + outer) * 2}" fill="${NAVY}"/>
  <rect x="${left - matte}" y="${top - matte}" width="${holeW + matte * 2}" height="${holeH + matte * 2}" fill="${IVORY}"/>
  <rect x="${left - 5}" y="${top - 5}" width="${holeW + 10}" height="${holeH + 10}" fill="none" stroke="${RED}" stroke-width="3"/>
  <rect x="${left}" y="${top}" width="${holeW}" height="${holeH}" fill="${YELLOW_DEEP}"/>
  ${placePath}
  ${datesPath}
  ${tagPath}
  <rect x="${qrLeft - 12}" y="${footerY - 12}" width="${qrSize + 24}" height="${qrSize + 40}" rx="12" fill="${IVORY}"/>
  <rect x="${qrLeft - 12}" y="${footerY - 12}" width="${qrSize + 24}" height="${qrSize + 40}" rx="12" fill="none" stroke="${NAVY}" stroke-width="3"/>
  ${scanPath}
</svg>`);

const guest = await sharp(photo)
  .rotate()
  .resize(holeW, holeH, { fit: "cover", position: "attention" })
  .jpeg({ quality: 94 })
  .toBuffer();

const disk = await sharp(
  Buffer.from(
    `<svg width="${logoW}" height="${logoW}" xmlns="http://www.w3.org/2000/svg"><circle cx="${logoW / 2}" cy="${logoW / 2}" r="${logoW / 2}" fill="#fff"/></svg>`,
  ),
)
  .png()
  .toBuffer();

const brand = await sharp(brandFile)
  .resize(logoW, logoW, { fit: "cover" })
  .ensureAlpha()
  .composite([{ input: disk, blend: "dest-in" }])
  .modulate({ saturation: 0.82, brightness: 1.02 })
  .png()
  .toBuffer();

const draftCaption = await sharp(
  Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect x="${pillX}" y="${pillY}" width="${approxW}" height="${pillH}" rx="${Math.round(pillH / 2)}" fill="${IVORY}" opacity="0.92"/>
      ${captionPath}
    </svg>`),
)
  .png()
  .toBuffer();

const qr = await QRCode.toBuffer("http://localhost:3000/s/demo-dary/keep/sample", {
  width: qrSize,
  margin: 2,
  errorCorrectionLevel: "M",
  color: { dark: "#122868", light: IVORY },
});

const out = await sharp({ create: { width: W, height: H, channels: 3, background: YELLOW } })
  .composite([
    { input: await sharp(plate).png().toBuffer(), left: 0, top: 0 },
    { input: guest, left, top },
    { input: brand, left: logoLeft, top: logoTop },
    { input: draftCaption, left: 0, top: 0 },
    { input: qr, left: qrLeft, top: qrTop },
  ])
  .jpeg({ quality: 96 })
  .toBuffer();

await mkdir("storage/outputs", { recursive: true });
await writeFile("storage/outputs/dary-path-verify.jpg", out);
console.log("wrote storage/outputs/dary-path-verify.jpg", out.length, "bytes");
