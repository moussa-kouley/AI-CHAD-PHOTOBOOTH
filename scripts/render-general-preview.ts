/**
 * Render the general (non-event) booth frames with a synthetic silhouette and
 * tile them into one contact sheet — checks the FGI Tchad footer plate.
 *   node --conditions=react-server --import tsx scripts/render-general-preview.ts [output.png]
 */
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { composeBrandedStill, parseBrand } from "../src/lib/branding";
import { INSTAGRAM_4X5, SELPHY_CP1500_4X6 } from "../src/lib/print-profile";

const FRAMES = ["strip", "sparkle", "brand", "instant", "held"] as const;

function syntheticGuest() {
  return sharp(Buffer.from(`
    <svg width="1200" height="1500" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2b4f8f"/>
          <stop offset="1" stop-color="#e3a457"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="1500" fill="url(#sky)"/>
      <ellipse cx="600" cy="560" rx="190" ry="240" fill="#8a5a3c"/>
      <path d="M210 1500 C 240 1040, 420 900, 600 900 C 780 900, 960 1040, 990 1500 Z" fill="#1d2b4a"/>
    </svg>`))
    .jpeg({ quality: 92 })
    .toBuffer();
}

async function main() {
  const output = process.argv[2] || path.join(process.cwd(), "public/themes/fgi/preview-general.png");
  const guest = await syntheticGuest();
  const shareUrl = "https://photobooth.abbaly.com/s/preview/keep/preview";
  const tileW = 600;
  const tiles: sharp.OverlayOptions[] = [];
  let tileH = 0;

  for (const [index, frame] of FRAMES.entries()) {
    const brand = parseBrand(JSON.stringify({ frame, eventName: "Booth général", showTitle: true, primary: "#c8a25a" }));
    const still = await composeBrandedStill(guest, brand, shareUrl, {
      printProfile: index % 2 ? INSTAGRAM_4X5 : SELPHY_CP1500_4X6,
      dateLabel: "19 DÉC. 2026",
    });
    const tile = await sharp(still).resize({ width: tileW }).png().toBuffer();
    const meta = await sharp(tile).metadata();
    tileH = Math.max(tileH, meta.height || 0);
    tiles.push({ input: tile, left: index * (tileW + 24) + 24, top: 24 });
  }

  await mkdir(path.dirname(output), { recursive: true });
  await sharp({
    create: { width: FRAMES.length * (tileW + 24) + 24, height: tileH + 48, channels: 3, background: "#d9d4ca" },
  })
    .composite(tiles)
    .png({ compressionLevel: 9 })
    .toFile(output);
  console.log(`wrote ${output}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
