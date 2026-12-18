import sharp from "sharp";

const MIN_LONG_EDGE = 2000;
const MAX_LONG_EDGE = 4096;
const MAX_UPSCALE = 2;

/**
 * Non-generative clean-up for "keep my exact photo" looks: upscale small captures,
 * mild denoise, luminance-only contrast stretch, gentle colour lift, edge-aware sharpen.
 * Pixels stay the guest's own — no face model, no inpainting, no reframing.
 */
export async function enhanceGuestStill(input: Buffer) {
  const oriented = await sharp(input, { failOn: "none" }).rotate().toBuffer();
  const meta = await sharp(oriented).metadata();
  const longEdge = Math.max(meta.width || 0, meta.height || 0) || MIN_LONG_EDGE;

  let target = longEdge;
  if (longEdge < MIN_LONG_EDGE) target = Math.min(MIN_LONG_EDGE, Math.round(longEdge * MAX_UPSCALE));
  if (longEdge > MAX_LONG_EDGE) target = MAX_LONG_EDGE;

  let pipeline = sharp(oriented, { failOn: "none" });
  if (target !== longEdge) {
    pipeline = pipeline.resize(target, target, { fit: "inside", kernel: sharp.kernel.lanczos3 });
  }

  return pipeline
    .blur(0.45)
    .normalise({ lower: 0.5, upper: 99.5 })
    .modulate({ saturation: 1.05 })
    .sharpen({ sigma: 1.1, m1: 0.4, m2: 2.2, x1: 2.5, y2: 12, y3: 20 })
    .jpeg({ quality: 94, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toBuffer();
}
