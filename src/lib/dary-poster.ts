import "server-only";
import { readFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import QRCode from "qrcode";
import { DARY_DATES_SHORT, DARY_EDITION } from "./dary-agenda";
import {
  DARY_COLORS,
  DARY_LOGO_BOX,
  DARY_LOGO_DRAFT_CAPTION,
  DARY_LOGO_DRAFT_LABEL,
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
function plateSvg(W: number, H: number, region?: string) {
  const { yellow, yellowDeep, navy, red, ivory, ink } = DARY_COLORS;
  const place = escapeXml(region || "Festival DARY");
  const dates = escapeXml(DARY_DATES_SHORT);
  const edition = escapeXml(DARY_EDITION);
  const qrSize = Math.round(DARY_QR_BOX.size * W);
  const qrLeft = Math.round(W - DARY_QR_BOX.right * W - qrSize);
  const footerY = H - Math.round(DARY_QR_BOX.bottom * H) - qrSize;
  const { left, top, width, height } = holePx(W, H);
  const matte = 18;
  const outer = 8;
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
        <linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${yellow}"/>
          <stop offset="100%" stop-color="${yellowDeep}"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#wash)"/>
      ${motifs}
      <rect x="0" y="0" width="${W}" height="14" fill="${navy}"/>
      <rect x="0" y="14" width="${W}" height="8" fill="${red}"/>
      <rect x="0" y="${H - 22}" width="${W}" height="8" fill="${red}"/>
      <rect x="0" y="${H - 14}" width="${W}" height="14" fill="${navy}"/>

      <!-- Professional photo matte: navy → ivory → red hairline -->
      <rect x="${left - matte - outer}" y="${top - matte - outer}" width="${width + (matte + outer) * 2}" height="${height + (matte + outer) * 2}" fill="${navy}"/>
      <rect x="${left - matte}" y="${top - matte}" width="${width + matte * 2}" height="${height + matte * 2}" fill="${ivory}"/>
      <rect x="${left - 5}" y="${top - 5}" width="${width + 10}" height="${height + 10}" fill="none" stroke="${red}" stroke-width="3"/>
      <rect x="${left}" y="${top}" width="${width}" height="${height}" fill="${yellowDeep}"/>

      <text x="60" y="${footerY + 32}" fill="${ink}" font-size="28" letter-spacing="1" font-family="Helvetica, Arial, sans-serif" font-weight="700">${place}</text>
      <text x="60" y="${footerY + 62}" fill="${navy}" font-size="17" letter-spacing="2" font-family="Helvetica, Arial, sans-serif">${dates}</text>
      <text x="60" y="${footerY + 90}" fill="${red}" font-size="15" letter-spacing="1" font-family="Georgia, 'Times New Roman', serif">Notre Pays, nos merveilles · ${edition}</text>
      <rect x="${qrLeft - 12}" y="${footerY - 12}" width="${qrSize + 24}" height="${qrSize + 40}" rx="12" fill="${ivory}"/>
      <rect x="${qrLeft - 12}" y="${footerY - 12}" width="${qrSize + 24}" height="${qrSize + 40}" rx="12" fill="none" stroke="${navy}" stroke-width="3"/>
      <text x="${qrLeft + qrSize / 2}" y="${footerY + qrSize + 20}" fill="${navy}" font-size="12" letter-spacing="2" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700">SCANNEZ</text>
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

async function brandMark(size: number) {
  const disk = await sharp(
    Buffer.from(`
      <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/>
      </svg>`),
  )
    .png()
    .toBuffer();

  const crest = await sharp(await readFile(BRAND_FILE))
    .resize(size, size, { fit: "cover", kernel: sharp.kernel.lanczos3 })
    .ensureAlpha()
    .composite([{ input: disk, blend: "dest-in" }])
    .modulate({ saturation: 0.82, brightness: 1.02 })
    .png()
    .toBuffer();

  const ribbonH = Math.max(18, Math.round(size * 0.2));
  const fontSize = Math.max(11, Math.round(size * 0.11));
  const draft = await sharp(
    Buffer.from(`
      <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-12 ${size / 2} ${size / 2})">
          <rect x="${Math.round(size * 0.06)}" y="${Math.round(size * 0.52)}" width="${Math.round(size * 0.88)}" height="${ribbonH}" rx="4" fill="${DARY_COLORS.navy}" opacity="0.94"/>
          <text x="50%" y="${Math.round(size * 0.52 + ribbonH * 0.68)}" text-anchor="middle" fill="${DARY_COLORS.ivory}" font-size="${fontSize}" font-weight="700" letter-spacing="2.5" font-family="Helvetica, Arial, sans-serif">${escapeXml(DARY_LOGO_DRAFT_LABEL)}</text>
        </g>
      </svg>`),
  )
    .png()
    .toBuffer();

  return sharp(crest).composite([{ input: draft }]).png().toBuffer();
}

function logoDraftCaptionSvg(W: number, H: number, logo: { left: number; top: number; width: number }) {
  const fontSize = Math.max(11, Math.round(logo.width * 0.11));
  const y = logo.top + logo.width + Math.round(fontSize * 1.15);
  return Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <text x="${logo.left + logo.width / 2}" y="${y}" text-anchor="middle" fill="${DARY_COLORS.navyDeep}" font-size="${fontSize}" font-weight="700" letter-spacing="0.6" font-family="Helvetica, Arial, sans-serif">${escapeXml(DARY_LOGO_DRAFT_CAPTION)}</text>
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
    sharp(plateSvg(W, H, region)).png().toBuffer(),
    framedGuest(photo, hole.width, hole.height),
    brandMark(logo.width),
    sharp(logoDraftCaptionSvg(W, H, logo)).png().toBuffer(),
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
