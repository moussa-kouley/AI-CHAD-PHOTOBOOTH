/** Matches active print profile aspect (SELPHY 4×6 portrait = 2/3). */
export const DARY_FRAME_RATIO = 2 / 3;

/** Official Festival DARY palette (from brand art). */
export const DARY_COLORS = {
  yellow: "#F5C518",
  yellowDeep: "#E8B40E",
  navy: "#1A3A8F",
  navyDeep: "#122868",
  red: "#C1272D",
  ivory: "#FFF8E7",
  ink: "#0B1B4A",
} as const;

/**
 * Rectangular portrait window — fills naturally, no circular crop.
 * Aspect stays near 3:4 so guest photos match the hole.
 */
export const DARY_PHOTO_HOLE = {
  left: 0.17,
  top: 0.195,
  width: 0.66,
  height: 0.66, // same % on a 3:4 plate → true portrait window
} as const;

/** Small brand crest above the photo frame. */
export const DARY_LOGO_BOX = {
  left: 0.38,
  top: 0.018,
  width: 0.24,
} as const;

/**
 * Festival crest is not licensed yet — tiny guest-facing draft mark
 * beside/under the crest (never covering the artwork).
 */
export const DARY_LOGO_DRAFT_LABEL = "exemple";
export const DARY_LOGO_DRAFT_CAPTION = "logo à titre d'exemple";

export const DARY_FACE_POSITION = "center 22%";

/** QR lives in the yellow footer, outside the photo. */
export const DARY_QR_BOX = {
  size: 0.1,
  right: 0.055,
  bottom: 0.032,
} as const;

export function daryPhotoHoleCss() {
  const { left, top, width, height } = DARY_PHOTO_HOLE;
  return {
    left: `${left * 100}%`,
    top: `${top * 100}%`,
    width: `${width * 100}%`,
    height: `${height * 100}%`,
  };
}

export function daryLogoCss() {
  const width = DARY_LOGO_BOX.width;
  const height = width * (3 / 4);
  return {
    left: `${DARY_LOGO_BOX.left * 100}%`,
    top: `${DARY_LOGO_BOX.top * 100}%`,
    width: `${width * 100}%`,
    height: `${height * 100}%`,
  };
}
