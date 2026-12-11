import { readFile, writeFile, mkdir } from "fs/promises";
import sharp from "sharp";
import QRCode from "qrcode";

const W = 1200;
const H = 1600;
const YELLOW = "#F5C518";
const YELLOW_DEEP = "#E8B40E";
const NAVY = "#1A3A8F";
const RED = "#C1272D";
const IVORY = "#FFF8E7";
const INK = "#0B1B4A";
const HOLE = { left: 0.17, top: 0.195, width: 0.66, height: 0.66 };
const LOGO = { left: 0.38, top: 0.018, width: 0.24 };
const QR = { size: 0.1, right: 0.055, bottom: 0.032 };

const photoPath = process.argv[2] || "public/themes/dary/tibesti.jpg";
const photo = await readFile(photoPath);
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

console.log(`hole ${holeW}x${holeH} ratio ${(holeW / holeH).toFixed(3)}`);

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
  <text x="60" y="${footerY + 32}" fill="${INK}" font-size="28" font-family="Helvetica, Arial, sans-serif" font-weight="700">Tibesti</text>
  <text x="60" y="${footerY + 62}" fill="${NAVY}" font-size="17" letter-spacing="2" font-family="Helvetica, Arial, sans-serif">19 DÉC 2026 – 3 JAN 2027</text>
  <text x="60" y="${footerY + 90}" fill="${RED}" font-size="15" font-family="Georgia, serif">Notre Pays, nos merveilles · 8e édition</text>
  <rect x="${qrLeft - 12}" y="${footerY - 12}" width="${qrSize + 24}" height="${qrSize + 40}" rx="12" fill="${IVORY}"/>
  <rect x="${qrLeft - 12}" y="${footerY - 12}" width="${qrSize + 24}" height="${qrSize + 40}" rx="12" fill="none" stroke="${NAVY}" stroke-width="3"/>
  <text x="${qrLeft + qrSize / 2}" y="${footerY + qrSize + 20}" fill="${NAVY}" font-size="12" letter-spacing="2" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700">SCANNEZ</text>
</svg>`);

const guest = await sharp(photo)
  .rotate()
  .resize(holeW, holeH, { fit: "cover", position: "attention" })
  .jpeg({ quality: 94 })
  .toBuffer();

const disk = await sharp(
  Buffer.from(`<svg width="${logoW}" height="${logoW}" xmlns="http://www.w3.org/2000/svg"><circle cx="${logoW / 2}" cy="${logoW / 2}" r="${logoW / 2}" fill="#fff"/></svg>`),
)
  .png()
  .toBuffer();
const crest = await sharp(brandFile)
  .resize(logoW, logoW, { fit: "cover" })
  .ensureAlpha()
  .composite([{ input: disk, blend: "dest-in" }])
  .modulate({ saturation: 0.82, brightness: 1.02 })
  .png()
  .toBuffer();

const ribbonH = Math.max(18, Math.round(logoW * 0.2));
const draftFont = Math.max(11, Math.round(logoW * 0.11));
const draftRibbon = await sharp(
  Buffer.from(`
    <svg width="${logoW}" height="${logoW}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-12 ${logoW / 2} ${logoW / 2})">
        <rect x="${Math.round(logoW * 0.06)}" y="${Math.round(logoW * 0.52)}" width="${Math.round(logoW * 0.88)}" height="${ribbonH}" rx="4" fill="${NAVY}" opacity="0.94"/>
        <text x="50%" y="${Math.round(logoW * 0.52 + ribbonH * 0.68)}" text-anchor="middle" fill="${IVORY}" font-size="${draftFont}" font-weight="700" letter-spacing="2.5" font-family="Helvetica, Arial, sans-serif">EXEMPLE</text>
      </g>
    </svg>`),
)
  .png()
  .toBuffer();
const brand = await sharp(crest).composite([{ input: draftRibbon }]).png().toBuffer();

const captionFont = Math.max(11, Math.round(logoW * 0.11));
const draftCaption = await sharp(
  Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <text x="${logoLeft + logoW / 2}" y="${logoTop + logoW + Math.round(captionFont * 1.15)}" text-anchor="middle" fill="#122868" font-size="${captionFont}" font-weight="700" letter-spacing="0.6" font-family="Helvetica, Arial, sans-serif">Logo à titre d'exemple</text>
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
await writeFile("storage/outputs/dary-festival-sample.jpg", out);
console.log("wrote storage/outputs/dary-festival-sample.jpg");
