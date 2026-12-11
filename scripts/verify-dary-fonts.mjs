import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";
import sharp from "sharp";
import QRCode from "qrcode";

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

const regularB64 = (await readFile(path.join(process.cwd(), "assets/fonts/NotoSans-Regular.ttf"))).toString("base64");
const boldB64 = (await readFile(path.join(process.cwd(), "assets/fonts/NotoSans-Bold.ttf"))).toString("base64");
const fontCss = [
  `@font-face{font-family:'PosterSans';src:url('data:font/ttf;base64,${regularB64}') format('truetype');font-weight:400;font-style:normal;}`,
  `@font-face{font-family:'PosterSans';src:url('data:font/ttf;base64,${boldB64}') format('truetype');font-weight:700;font-style:normal;}`,
].join("");
const fa = (w) => `font-family="PosterSans, Helvetica, Arial, sans-serif" font-weight="${w}"`;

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
const approxW = Math.round(caption.length * captionFont * 0.52 + captionFont * 1.1);
const pillH = Math.round(captionFont + captionFont * 0.56);
const cx = logoLeft + logoW / 2;
const cy = logoTop + logoW + Math.round(captionFont * 0.35);
const pillX = Math.round(cx - approxW / 2);
const pillY = cy - captionFont + Math.round(captionFont * 0.05);

const plate = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs><style type="text/css"><![CDATA[${fontCss}]]></style></defs>
  <rect width="${W}" height="${H}" fill="${YELLOW}"/>
  <rect x="0" y="0" width="${W}" height="14" fill="${NAVY}"/>
  <rect x="0" y="14" width="${W}" height="8" fill="${RED}"/>
  <rect x="0" y="${H - 22}" width="${W}" height="8" fill="${RED}"/>
  <rect x="0" y="${H - 14}" width="${W}" height="14" fill="${NAVY}"/>
  <rect x="${left - matte - outer}" y="${top - matte - outer}" width="${holeW + (matte + outer) * 2}" height="${holeH + (matte + outer) * 2}" fill="${NAVY}"/>
  <rect x="${left - matte}" y="${top - matte}" width="${holeW + matte * 2}" height="${holeH + matte * 2}" fill="${IVORY}"/>
  <rect x="${left - 5}" y="${top - 5}" width="${holeW + 10}" height="${holeH + 10}" fill="none" stroke="${RED}" stroke-width="3"/>
  <rect x="${left}" y="${top}" width="${holeW}" height="${holeH}" fill="${YELLOW_DEEP}"/>
  <text x="52" y="${footerY + 36}" fill="${INK}" font-size="36" letter-spacing="0.5" ${fa(700)}>Tibesti</text>
  <text x="52" y="${footerY + 68}" fill="${NAVY}" font-size="22" letter-spacing="1.5" ${fa(700)}>19 DÉC 2026 – 3 JAN 2027</text>
  <text x="52" y="${footerY + 96}" fill="${RED}" font-size="18" letter-spacing="0.8" ${fa(400)}>Notre Pays, nos merveilles · 8e édition</text>
  <rect x="${qrLeft - 12}" y="${footerY - 12}" width="${qrSize + 24}" height="${qrSize + 40}" rx="12" fill="${IVORY}"/>
  <rect x="${qrLeft - 12}" y="${footerY - 12}" width="${qrSize + 24}" height="${qrSize + 40}" rx="12" fill="none" stroke="${NAVY}" stroke-width="3"/>
  <text x="${qrLeft + qrSize / 2}" y="${footerY + qrSize + 22}" fill="${NAVY}" font-size="15" letter-spacing="2.2" text-anchor="middle" ${fa(700)}>SCANNEZ</text>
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
      <defs><style type="text/css"><![CDATA[${fontCss}]]></style></defs>
      <rect x="${pillX}" y="${pillY}" width="${approxW}" height="${pillH}" rx="${Math.round(pillH / 2)}" fill="${IVORY}" opacity="0.92"/>
      <text x="${cx}" y="${cy + Math.round(captionFont * 0.35)}" text-anchor="middle" fill="#122868" font-size="${captionFont}" letter-spacing="0.4" ${fa(700)}>${caption}</text>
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
await writeFile("storage/outputs/dary-font-verify.jpg", out);
console.log("wrote storage/outputs/dary-font-verify.jpg", out.length, "bytes");
