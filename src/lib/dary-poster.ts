import "server-only";
import { readFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import QRCode from "qrcode";
import { posterFontAttrs, posterFontFaceCss } from "./canvas-fonts";
import { DARY_DATES_SHORT, DARY_EDITION } from "./dary-agenda";
import {
  DARY_COLORS,
  DARY_LOGO_BOX,
  DARY_LOGO_DRAFT_CAPTION,
  DARY_PHOTO_HOLE,
  DARY_QR_BOX,
} from "./dary-poster-box";
import { ACTIVE_PRINT_PROFILE, type PrintProfile } from "./print-profile";

const BRAND_FILE = path.join(process.cwd(), "public/brand/dary-festival.jpg");

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[ch] || ch);
}

function holePx(W: number, H: number) {
  const left = Math.round(DARY_PHOTO_HOLE.left * W);
  const top = Math.round(DARY_PHOTO_HOLE.top * H);
  const width = Math.round(DARY_PHOTO_HOLE.width * W);
  const height = Math.round(DARY_PHOTO_HOLE.height * H);
  return { left, top, width, height };
}

function logoPx(W: number, H: number) {
  const width = Math.round(DARY_LOGO_BOX.width * W);
  const left = Math.round(DARY_LOGO_BOX.left * W);
  const top = Math.round(DARY_LOGO_BOX.top * H);
  return { left, top, width, height: width };
}

/** Yellow festival plate + professional rectangular frame matte. */
async function plateSvg(W: number, H: number, region?: string) {
  const { yellow, yellowDeep, navy, red, ivory, ink } = DARY_COLORS;
  const place = escapeXml(region || "Festival DARY");
  const dates = escapeXml(DARY_DATES_SHORT);
  const edition = escapeXml(DARY_EDITION);
  const fontCss = await posterFontFaceCss();
  const bold = posterFontAttrs(700);
  const regular = posterFontAttrs(400);
  const s = W / 1200;
  // Print-forward hierarchy: Bold titles read at SELPHY 4×6 + phone thumbnails.
  const fsPlace = Math.max(30, Math.round(36 * s));
  const fsDates = Math.max(18, Math.round(22 * s));
  const fsTag = Math.max(15, Math.round(18 * s));
  const fsScan = Math.max(13, Math.round(15 * s));
  const textX = Math.round(52 * s);
  const qrSize = Math.round(DARY_QR_BOX.size * W);
  const qrLeft = Math.round(W - DARY_QR_BOX.right * W - qrSize);
  const footerY = H - Math.round(DARY_QR_BOX.bottom * H) - qrSize;
  const { left, top, width, height } = holePx(W, H);
  const matte = Math.max(14, Math.round(18 * s));
  const outer = Math.max(6, Math.round(8 * s));
  const motifStepX = Math.max(200, Math.round(W / 4.2));
  const motifStepY = Math.max(180, Math.round(H / 6.4));

  const motifs = Array.from({ length: 24 }, (_, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = Math.round(W * 0.075) + col * motifStepX;
    const y = Math.round(H * 0.07) + row * motifStepY;
    const kind = i % 3;
    if (kind === 0) {
      return `<g opacity="0.07" fill="${navy}" transform="translate(${x},${y})">
        <ellipse cx="28" cy="48" rx="30" ry="10"/><path d="M8 48 Q28 8 48 48 Z"/>
      </g>`;
    }
    if (kind === 1) {
      return `<g opacity="0.07" fill="${navy}" transform="translate(${x},${y})">
        <ellipse cx="28" cy="18" rx="20" ry="8"/>
        <rect x="10" y="18" width="36" height="28" rx="4"/>
        <ellipse cx="28" cy="46" rx="20" ry="8"/>
      </g>`;
    }
    return `<g opacity="0.07" fill="${navy}" transform="translate(${x},${y})">
      <ellipse cx="28" cy="42" rx="18" ry="8"/>
      <path d="M12 42 Q12 18 28 14 Q44 18 44 42 Z"/>
    </g>`;
  }).join("");

  return Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <style type="text/css"><![CDATA[${fontCss}]]></style>
        <linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${yellow}"/>
          <stop offset="100%" stop-color="${yellowDeep}"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#wash)"/>
      ${motifs}
      <rect x="0" y="0" width="${W}" height="${Math.round(14 * s)}" fill="${navy}"/>
      <rect x="0" y="${Math.round(14 * s)}" width="${W}" height="${Math.round(8 * s)}" fill="${red}"/>
      <rect x="0" y="${H - Math.round(22 * s)}" width="${W}" height="${Math.round(8 * s)}" fill="${red}"/>
      <rect x="0" y="${H - Math.round(14 * s)}" width="${W}" height="${Math.round(14 * s)}" fill="${navy}"/>

      <!-- Professional photo matte: navy → ivory → red hairline -->
      <rect x="${left - matte - outer}" y="${top - matte - outer}" width="${width + (matte + outer) * 2}" height="${height + (matte + outer) * 2}" fill="${navy}"/>
      <rect x="${left - matte}" y="${top - matte}" width="${width + matte * 2}" height="${height + matte * 2}" fill="${ivory}"/>
      <rect x="${left - 5}" y="${top - 5}" width="${width + 10}" height="${height + 10}" fill="none" stroke="${red}" stroke-width="3"/>
      <rect x="${left}" y="${top}" width="${width}" height="${height}" fill="${yellowDeep}"/>

      <text x="${textX}" y="${footerY + Math.round(36 * s)}" fill="${ink}" font-size="${fsPlace}" letter-spacing="0.5" ${bold}>${place}</text>
      <text x="${textX}" y="${footerY + Math.round(68 * s)}" fill="${navy}" font-size="${fsDates}" letter-spacing="1.5" ${bold}>${dates}</text>
      <text x="${textX}" y="${footerY + Math.round(96 * s)}" fill="${red}" font-size="${fsTag}" letter-spacing="0.8" ${regular}>Notre Pays, nos merveilles · ${edition}</text>
      <rect x="${qrLeft - 12}" y="${footerY - 12}" width="${qrSize + 24}" height="${qrSize + 40}" rx="12" fill="${ivory}"/>
      <rect x="${qrLeft - 12}" y="${footerY - 12}" width="${qrSize + 24}" height="${qrSize + 40}" rx="12" fill="none" stroke="${navy}" stroke-width="3"/>
      <text x="${qrLeft + qrSize / 2}" y="${footerY + qrSize + Math.round(22 * s)}" fill="${navy}" font-size="${fsScan}" letter-spacing="2.2" text-anchor="middle" ${bold}>SCANNEZ</text>
    </svg>`);
}

/** Guest fills the rectangular frame edge-to-edge — natural portrait, full subject. */
async function framedGuest(photo: Buffer, width: number, height: number) {
  return sharp(photo, { failOn: "none" })
    .rotate()
    .resize(width, height, {
      fit: "cover",
      position: "attention",
      kernel: sharp.kernel.lanczos3,
    })
    .jpeg({ quality: 94 })
    .toBuffer();
}

/** Crest only — draft mark lives under the logo, never over it. */
async function brandMark(size: number) {
  const disk = await sharp(
    Buffer.from(`
      <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/>
      </svg>`),
  )
    .png()
    .toBuffer();

  return sharp(await readFile(BRAND_FILE))
    .resize(size, size, { fit: "cover", kernel: sharp.kernel.lanczos3 })
    .ensureAlpha()
    .composite([{ input: disk, blend: "dest-in" }])
    .modulate({ saturation: 0.82, brightness: 1.02 })
    .png()
    .toBuffer();
}

/** Tiny discreet draft caption under the crest (does not cover artwork). */
async function logoDraftCaptionSvg(W: number, H: number, logo: { left: number; top: number; width: number }) {
  const fontCss = await posterFontFaceCss();
  const fontSize = Math.max(9, Math.round(logo.width * 0.055));
  const padX = Math.round(fontSize * 0.55);
  const padY = Math.round(fontSize * 0.28);
  const label = escapeXml(DARY_LOGO_DRAFT_CAPTION);
  // Approximate label width for a centered pill under the crest
  const approxW = Math.round(label.length * fontSize * 0.52 + padX * 2);
  const pillH = Math.round(fontSize + padY * 2);
  const cx = logo.left + logo.width / 2;
  const y = logo.top + logo.width + Math.round(fontSize * 0.35);
  const pillX = Math.round(cx - approxW / 2);
  const pillY = y - fontSize + Math.round(padY * 0.2);
  return Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <style type="text/css"><![CDATA[${fontCss}]]></style>
      </defs>
      <rect x="${pillX}" y="${pillY}" width="${approxW}" height="${pillH}" rx="${Math.round(pillH / 2)}" fill="${DARY_COLORS.ivory}" opacity="0.92"/>
      <text x="${cx}" y="${y + Math.round(fontSize * 0.35)}" text-anchor="middle" fill="${DARY_COLORS.navyDeep}" font-size="${fontSize}" letter-spacing="0.4" ${posterFontAttrs(700)}>${label}</text>
    </svg>`);
}

export async function composeDaryPoster(
  photo: Buffer,
  shareUrl?: string,
  region?: string,
  printProfile: PrintProfile = ACTIVE_PRINT_PROFILE,
) {
  const W = printProfile.widthPx;
  const H = printProfile.heightPx;
  const hole = holePx(W, H);
  const logo = logoPx(W, H);

  const [plate, guest, brand, draftCaption] = await Promise.all([
    plateSvg(W, H, region).then((svg) => sharp(svg).png().toBuffer()),
    framedGuest(photo, hole.width, hole.height),
    brandMark(logo.width),
    logoDraftCaptionSvg(W, H, logo).then((svg) => sharp(svg).png().toBuffer()),
  ]);

  const layers: sharp.OverlayOptions[] = [
    { input: plate, left: 0, top: 0 },
    { input: guest, left: hole.left, top: hole.top },
    { input: brand, left: logo.left, top: logo.top },
    { input: draftCaption, left: 0, top: 0 },
  ];

  if (shareUrl) {
    const qrSize = Math.round(DARY_QR_BOX.size * W);
    const qrLeft = Math.round(W - DARY_QR_BOX.right * W - qrSize);
    const qrTop = Math.round(H - DARY_QR_BOX.bottom * H - qrSize);
    const qr = await QRCode.toBuffer(shareUrl, {
      width: qrSize,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: DARY_COLORS.navyDeep, light: DARY_COLORS.ivory },
    });
    layers.push({ input: qr, left: qrLeft, top: qrTop });
  }

  return sharp({
    create: { width: W, height: H, channels: 3, background: DARY_COLORS.yellow },
  })
    .composite(layers)
    .jpeg({ quality: 96, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toBuffer();
}
