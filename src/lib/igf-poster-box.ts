/** IGF 2026 souvenir plate — shared by the sharp composer and the CSS preview. */

import { IGF_LOGO_RATIO } from "./igf-agenda";

export const IGF_COLORS = {
  paper: "#FFFFFF",
  ink: "#111111",
  black: "#141414",
  red: "#B8232F",
  green: "#1E7A3C",
  teal: "#3D8B8B",
  tealDeep: "#2A6767",
  mute: "#4A4F55",
  rule: "#C9CED2",
} as const;

/** Guest window aspect (portrait 3:4 — phone uploads fit with little or no crop). */
export const IGF_HOLE_ASPECT = 3 / 4;

export type IgfBox = { left: number; top: number; width: number; height: number };

export type IgfLayout = {
  s: number;
  stripe: number;
  /** One header row: UN IGF (left) · IGF 2026 Kenya (centre, largest) · Chad Youth IGF (right). */
  unLogo: IgfBox;
  eventLogo: IgfBox;
  yigfLogo: IgfBox;
  dividers: [IgfBox, IgfBox];
  hole: IgfBox;
  footerTop: number;
  textX: number;
  textW: number;
  qr: IgfBox;
};

/**
 * Built top-down for the header and bottom-up for the footer so any print profile
 * (4×6, 4:5) keeps both readable; the photo window takes the height in between.
 */
export function igfLayout(W: number, H: number): IgfLayout {
  const s = W / 1200;
  const stripe = Math.round(24 * s);
  const margin = Math.round(60 * s);

  const headerTop = stripe + Math.round(26 * s);
  const gap = Math.round(40 * s);
  const maxRow = W - Math.round(44 * s) * 2;
  // Optical sizing: the wide UN lockup sits shorter, the hero mark tallest.
  const want = { un: 84 * s, event: 156 * s, yigf: 104 * s };
  const rowW =
    want.un * IGF_LOGO_RATIO.un + want.event * IGF_LOGO_RATIO.event + want.yigf * IGF_LOGO_RATIO.yigf + gap * 2;
  const fit = rowW > maxRow ? maxRow / rowW : 1;
  const unH = Math.round(want.un * fit);
  const eventH = Math.round(want.event * fit);
  const yigfH = Math.round(want.yigf * fit);
  const unW = Math.round(unH * IGF_LOGO_RATIO.un);
  const eventW = Math.round(eventH * IGF_LOGO_RATIO.event);
  const yigfW = Math.round(yigfH * IGF_LOGO_RATIO.yigf);
  const rowLeft = Math.round((W - (unW + eventW + yigfW + gap * 2)) / 2);
  const mid = (h: number) => headerTop + Math.round((eventH - h) / 2);
  const unLogo = { left: rowLeft, top: mid(unH), width: unW, height: unH };
  const eventLogo = { left: unLogo.left + unW + gap, top: headerTop, width: eventW, height: eventH };
  const yigfLogo = { left: eventLogo.left + eventW + gap, top: mid(yigfH), width: yigfW, height: yigfH };
  const ruleW = Math.max(2, Math.round(2 * s));
  const rule = (x: number) => ({
    left: x - Math.round(ruleW / 2),
    top: headerTop + Math.round(eventH * 0.16),
    width: ruleW,
    height: Math.round(eventH * 0.68),
  });
  const dividers: [IgfBox, IgfBox] = [
    rule(unLogo.left + unW + Math.round(gap / 2)),
    rule(eventLogo.left + eventW + Math.round(gap / 2)),
  ];

  const footerH = Math.round(256 * s);
  const footerTop = H - stripe - footerH;
  const holeTop = headerTop + eventH + Math.round(30 * s);
  const holeBottom = footerTop - Math.round(22 * s);
  const holeH = Math.max(80, holeBottom - holeTop);
  const holeW = Math.round(Math.min(W * 0.82, holeH * IGF_HOLE_ASPECT));
  const hole = {
    left: Math.round((W - holeW) / 2),
    top: holeTop,
    width: holeW,
    height: holeH,
  };

  const qrSize = Math.round(150 * s);
  const qr = {
    left: W - margin - qrSize,
    top: footerTop + Math.round(34 * s),
    width: qrSize,
    height: qrSize,
  };
  const textX = margin;
  const textW = qr.left - Math.round(36 * s) - textX;

  return { s, stripe, unLogo, eventLogo, yigfLogo, dividers, hole, footerTop, textX, textW, qr };
}

/** Preview layout on the default SELPHY 4×6 plate (1200×1800). */
const PREVIEW_W = 1200;
const PREVIEW_H = 1800;
const PREVIEW = igfLayout(PREVIEW_W, PREVIEW_H);

function pct(box: IgfBox) {
  return {
    left: `${(box.left / PREVIEW_W) * 100}%`,
    top: `${(box.top / PREVIEW_H) * 100}%`,
    width: `${(box.width / PREVIEW_W) * 100}%`,
    height: `${(box.height / PREVIEW_H) * 100}%`,
  };
}

export function igfHoleCss() {
  return pct(PREVIEW.hole);
}

export function igfEventLogoCss() {
  return pct(PREVIEW.eventLogo);
}

export function igfUnLogoCss() {
  return pct(PREVIEW.unLogo);
}

export function igfYigfLogoCss() {
  return pct(PREVIEW.yigfLogo);
}

export function igfDividerCss() {
  return PREVIEW.dividers.map(pct);
}

export function igfFooterCss() {
  return {
    left: `${(PREVIEW.textX / PREVIEW_W) * 100}%`,
    top: `${(PREVIEW.footerTop / PREVIEW_H) * 100}%`,
    right: `${(PREVIEW.textX / PREVIEW_W) * 100}%`,
    bottom: `${(PREVIEW.stripe / PREVIEW_H) * 100}%`,
  };
}
