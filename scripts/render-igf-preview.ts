/**
 * Render IGF 2026 souvenirs through the real exact-photo path
 * (enhanceGuestStill → composeBrandedStill with the IGF booth brand).
 *   node --conditions=react-server --import tsx scripts/render-igf-preview.ts [input] [output.png]
 */
import { readFile, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { composeBrandedStill, parseBrand } from "../src/lib/branding";
import { enhanceGuestStill } from "../src/lib/enhance-still";
import { IGF_BRAND_JSON } from "../src/lib/igf-agenda";
import { INSTAGRAM_4X5, SELPHY_CP1500_4X6 } from "../src/lib/print-profile";

async function main() {
  const input = process.argv[2] || path.join(process.cwd(), "public/themes/guest-person.jpg");
  const output = process.argv[3] || path.join(process.cwd(), "public/themes/igf/preview.png");
  const brand = parseBrand(IGF_BRAND_JSON);
  if (brand.frame !== "igf") throw new Error(`IGF brand resolved to frame "${brand.frame}"`);

  const enhanced = await enhanceGuestStill(await readFile(input));
  const shareUrl = "https://photobooth.abbaly.com/s/preview/keep/preview";

  const print = await composeBrandedStill(enhanced, brand, shareUrl, { printProfile: SELPHY_CP1500_4X6 });
  await writeFile(output, await sharp(print).png({ compressionLevel: 9 }).toBuffer());

  const social = await composeBrandedStill(enhanced, brand, shareUrl, { printProfile: INSTAGRAM_4X5 });
  const socialOut = output.replace(/\.png$/, "-4x5.jpg");
  await writeFile(socialOut, social);

  console.log(`wrote ${output} and ${socialOut}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
