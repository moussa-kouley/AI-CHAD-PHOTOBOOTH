import "server-only";
import { readFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import QRCode from "qrcode";
import { posterTextPath, posterTextWidth, preloadPosterFonts } from "./canvas-fonts";
import {
  IGF_CITY,
  IGF_DATES,
  IGF_LOGOS,
  IGF_THEME,
  IGF_THEME_TAIL,
  IGF_TITLE,
  IGF_VENUE,
} from "./igf-agenda";
import { IGF_COLORS, igfLayout, type IgfBox } from "./igf-poster-box";
import { ACTIVE_PRINT_PROFILE, type PrintProfile } from "./print-profile";

function publicFile(webPath: string) {
  return path.join(process.cwd(), "public", webPath.replace(/^\//, ""));
}

/** Shrink until the line fits the column — titles never overflow on narrow profiles. */
async function fitSize(text: string, maxW: number, start: number, min: number, weight: 400 | 700, spacing = 0) {
  let size = start;
  while (size > min && (await posterTextWidth(text, size, weight, spacing)) > maxW) size -= 1;
  return size;
}

function kenyaStripe(y: number, W: number, h: number) {
  const unit = h / 24;
  const band = (offset: number, height: number, fill: string) =>
    `<rect x="0" y="${(y + offset * unit).toFixed(1)}" width="${W}" height="${(height * unit).toFixed(1)}" fill="${fill}"/>`;
  return [
    band(0, 7, IGF_COLORS.black),
    band(9, 6, IGF_COLORS.red),
    band(17, 7, IGF_COLORS.green),
  ].join("");
}

/** Faint circuit nodes in the side margins — echoes the IGF 2026 mark without touching it. */
function marginCircuits(W: number, hole: IgfBox, s: number) {
  const out: string[] = [];
  const left = hole.left;
  const right = W - hole.left - hole.width;
  const rows = 7;
  const step = hole.height / rows;
  for (let i = 0; i < rows; i++) {
    const y = Math.round(hole.top + step * (i + 0.5));
    const color = i % 3 === 0 ? IGF_COLORS.red : i % 3 === 1 ? IGF_COLORS.green : IGF_COLORS.teal;
    if (left > 60 * s) {
      const x0 = Math.round(left * 0.22);
      const x1 = Math.round(left - 26 * s);
      out.push(`<path d="M${x0} ${y} H${x1}" stroke="${color}" stroke-width="${Math.max(2, 3 * s)}" stroke-linecap="round" opacity="0.18"/>`);
      out.push(`<circle cx="${x0}" cy="${y}" r="${Math.max(3, 6 * s)}" fill="none" stroke="${color}" stroke-width="${Math.max(2, 3 * s)}" opacity="0.22"/>`);
    }
    if (right > 60 * s) {
      const x0 = Math.round(W - right * 0.22);
      const x1 = Math.round(W - right + 26 * s);
      out.push(`<path d="M${x1} ${y} H${x0}" stroke="${color}" stroke-width="${Math.max(2, 3 * s)}" stroke-linecap="round" opacity="0.18"/>`);
      out.push(`<circle cx="${x0}" cy="${y}" r="${Math.max(3, 6 * s)}" fill="none" stroke="${color}" stroke-width="${Math.max(2, 3 * s)}" opacity="0.22"/>`);
    }
  }
  return out.join("");
}

async function plateSvg(W: number, H: number) {
  await preloadPosterFonts();
  const L = igfLayout(W, H);
  const { s, hole, footerTop, textX, textW, qr, dividers } = L;
  const { ink, red, green, teal, tealDeep, black, paper, rule } = IGF_COLORS;

  const titleSize = await fitSize(IGF_TITLE, textW, Math.round(34 * s), Math.round(18 * s), 700, 0.2);
  const themeSize = await fitSize(IGF_THEME, textW, Math.round(25 * s), Math.round(15 * s), 700, 0.2);
  const tailSize = Math.round(themeSize * 0.92);
  const datesSize = Math.round(30 * s);
  const venueLine = `${IGF_VENUE} · ${IGF_CITY}`;
  const venueSize = await fitSize(venueLine, textW, Math.round(21 * s), Math.round(13 * s), 400, 0.2);
  const scanSize = Math.max(11, Math.round(15 * s));

  const yTitle = footerTop + Math.round(46 * s);
  const yTheme = footerTop + Math.round(84 * s);
  const yTail = footerTop + Math.round(114 * s);
  const yBar = footerTop + Math.round(132 * s);
  const yDates = footerTop + Math.round(176 * s);
  const yVenue = footerTop + Math.round(208 * s);

  const [titlePath, themePath, tailPath, datesPath, venuePath, scanPath] = await Promise.all([
    posterTextPath({ text: IGF_TITLE, x: textX, y: yTitle, fontSize: titleSize, fill: ink, weight: 700, letterSpacing: 0.2 }),
    posterTextPath({ text: IGF_THEME, x: textX, y: yTheme, fontSize: themeSize, fill: tealDeep, weight: 700, letterSpacing: 0.2 }),
    posterTextPath({ text: `— ${IGF_THEME_TAIL}`, x: textX, y: yTail, fontSize: tailSize, fill: red, weight: 400, letterSpacing: 0.3 }),
    posterTextPath({ text: IGF_DATES.toUpperCase(), x: textX, y: yDates, fontSize: datesSize, fill: red, weight: 700, letterSpacing: 1.6 * s }),
    posterTextPath({ text: venueLine, x: textX, y: yVenue, fontSize: venueSize, fill: ink, weight: 400, letterSpacing: 0.2 }),
    posterTextPath({
      text: "SCAN · SOUVENIR",
      x: qr.left + qr.width / 2,
      y: qr.top + qr.height + Math.round(26 * s),
      fontSize: scanSize,
      fill: tealDeep,
      weight: 700,
      letterSpacing: 1.4 * s,
      anchor: "middle",
    }),
  ]);

  const matte = Math.max(8, Math.round(12 * s));
  const line = Math.max(2, Math.round(3 * s));
  const corner = Math.round(70 * s);
  const cw = Math.max(4, Math.round(7 * s));
  const ox = hole.left - matte - line;
  const oy = hole.top - matte - line;
  const ow = hole.width + (matte + line) * 2;
  const oh = hole.height + (matte + line) * 2;
  const seg = Math.round(56 * s);
  const segH = Math.max(3, Math.round(6 * s));

  return Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${W}" height="${H}" fill="${paper}"/>
      ${kenyaStripe(0, W, L.stripe)}
      ${kenyaStripe(H - L.stripe, W, L.stripe)}
      ${marginCircuits(W, hole, s)}
      ${dividers.map((d) => `<rect x="${d.left}" y="${d.top}" width="${d.width}" height="${d.height}" fill="${rule}"/>`).join("")}

      <rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="none" stroke="${black}" stroke-width="${line}"/>
      <path d="M${ox - cw / 2} ${oy + corner} V${oy - cw / 2} H${ox + corner}" fill="none" stroke="${red}" stroke-width="${cw}"/>
      <path d="M${ox + ow - corner} ${oy - cw / 2} H${ox + ow + cw / 2} V${oy + corner}" fill="none" stroke="${teal}" stroke-width="${cw}"/>
      <path d="M${ox - cw / 2} ${oy + oh - corner} V${oy + oh + cw / 2} H${ox + corner}" fill="none" stroke="${teal}" stroke-width="${cw}"/>
      <path d="M${ox + ow - corner} ${oy + oh + cw / 2} H${ox + ow + cw / 2} V${oy + oh - corner}" fill="none" stroke="${green}" stroke-width="${cw}"/>
      <rect x="${hole.left}" y="${hole.top}" width="${hole.width}" height="${hole.height}" fill="#E9ECEC"/>

      ${titlePath}
      ${themePath}
      ${tailPath}
      <rect x="${textX}" y="${yBar}" width="${seg}" height="${segH}" fill="${black}"/>
      <rect x="${textX + seg + 4}" y="${yBar}" width="${seg}" height="${segH}" fill="${red}"/>
      <rect x="${textX + (seg + 4) * 2}" y="${yBar}" width="${seg}" height="${segH}" fill="${green}"/>
      <rect x="${textX + (seg + 4) * 3}" y="${yBar}" width="${seg}" height="${segH}" fill="${teal}"/>
      ${datesPath}
      ${venuePath}
      <rect x="${qr.left - 10 * s}" y="${qr.top - 10 * s}" width="${qr.width + 20 * s}" height="${qr.height + 48 * s}" rx="${12 * s}" fill="${paper}" stroke="${teal}" stroke-width="${Math.max(2, 2.5 * s)}"/>
      ${scanPath}
    </svg>`);
}

/** Exact composition kept: near-match aspect fills; otherwise the full photo sits on its own soft blur. */
async function fitGuest(photo: Buffer, width: number, height: number) {
  const oriented = await sharp(photo, { failOn: "none" }).rotate().toBuffer();
  const meta = await sharp(oriented).metadata();
  const srcRatio = (meta.width || width) / Math.max(1, meta.height || height);
  const holeRatio = width / height;
  const drift = Math.abs(srcRatio / holeRatio - 1);

  if (drift <= 0.12) {
    return sharp(oriented)
      .resize(width, height, { fit: "cover", position: "centre", kernel: sharp.kernel.lanczos3 })
      .jpeg({ quality: 95, chromaSubsampling: "4:4:4" })
      .toBuffer();
  }

  const [backdrop, subject] = await Promise.all([
    sharp(oriented)
      .resize(width, height, { fit: "cover", position: "centre" })
      .blur(Math.max(18, Math.round(width / 28)))
      .modulate({ brightness: 0.82, saturation: 0.9 })
      .toBuffer(),
    sharp(oriented)
      .resize(width, height, { fit: "inside", kernel: sharp.kernel.lanczos3 })
      .toBuffer(),
  ]);
  return sharp(backdrop)
    .composite([{ input: subject, gravity: "centre" }])
    .jpeg({ quality: 95, chromaSubsampling: "4:4:4" })
    .toBuffer();
}

/** Logo art as supplied — only scaled, never recoloured or redrawn. */
async function logoArt(webPath: string, width: number, height: number) {
  return sharp(await readFile(publicFile(webPath)))
    .resize(width, height, {
      fit: "contain",
      background: { r: 255, g: 255, b: 255, alpha: 1 },
      kernel: sharp.kernel.lanczos3,
    })
    .flatten({ background: "#ffffff" })
    .png()
    .toBuffer();
}

export async function composeIgfPoster(
  photo: Buffer,
  shareUrl?: string,
  printProfile: PrintProfile = ACTIVE_PRINT_PROFILE,
) {
  const W = printProfile.widthPx;
  const H = printProfile.heightPx;
  const L = igfLayout(W, H);

  const [plate, guest, unLogo, eventLogo, yigfLogo] = await Promise.all([
    plateSvg(W, H).then((svg) => sharp(svg).png().toBuffer()),
    fitGuest(photo, L.hole.width, L.hole.height),
    logoArt(IGF_LOGOS.un, L.unLogo.width, L.unLogo.height),
    logoArt(IGF_LOGOS.event, L.eventLogo.width, L.eventLogo.height),
    logoArt(IGF_LOGOS.yigf, L.yigfLogo.width, L.yigfLogo.height),
  ]);

  const layers: sharp.OverlayOptions[] = [
    { input: plate, left: 0, top: 0 },
    { input: guest, left: L.hole.left, top: L.hole.top },
    { input: unLogo, left: L.unLogo.left, top: L.unLogo.top },
    { input: eventLogo, left: L.eventLogo.left, top: L.eventLogo.top },
    { input: yigfLogo, left: L.yigfLogo.left, top: L.yigfLogo.top },
  ];

  if (shareUrl) {
    const qr = await QRCode.toBuffer(shareUrl, {
      width: L.qr.width,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: IGF_COLORS.black, light: IGF_COLORS.paper },
    });
    layers.push({ input: await sharp(qr).resize(L.qr.width, L.qr.height).png().toBuffer(), left: L.qr.left, top: L.qr.top });
  }

  return sharp({ create: { width: W, height: H, channels: 3, background: IGF_COLORS.paper } })
    .composite(layers)
    .jpeg({ quality: 96, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toBuffer();
}
