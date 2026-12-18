/** IGF 2026 Nairobi — public guest booth (no login). */

export const IGF_PUBLIC_TOKEN = "igf2026";
export const IGF_SLUG = "igf-2026-nairobi";

export const IGF_EVENT = "IGF 2026";
export const IGF_TITLE = "21st Annual Meeting of the Internet Governance Forum";
export const IGF_THEME = "Governing the Internet in the Age of Intelligence";
export const IGF_THEME_TAIL = "Our Shared Responsibility";
export const IGF_DATES = "14–18 December 2026";
export const IGF_DATES_SHORT = "14–18 DEC 2026";
/** Verified: intgovforum.org/en/content/igf-2026-venue-kenyatta-international-convention-centre */
export const IGF_VENUE = "Kenyatta International Convention Centre (KICC)";
export const IGF_CITY = "Nairobi, Kenya";
export const IGF_PLACE = `KICC · ${IGF_CITY}`;

/** The IGF booth carries exactly these three marks (Chad is represented by Youth IGF, not FGI Tchad). */
export const IGF_LOGOS = {
  un: "/themes/igf/igf-un-logo.png",
  event: "/themes/igf/igf2026-kenya-logo.png",
  yigf: "/themes/igf/yigf-chad-logo.png",
} as const;

export const IGF_LOGO_RATIO = {
  un: 884 / 215,
  event: 782 / 305,
  yigf: 322 / 132,
} as const;

export type IgfTemplate = {
  slug: string;
  look: string;
  title: string;
  topic: string;
  blurb: string;
  cover: string;
  portrait: string;
  /** No generative AI — enhance the guest photo and apply the IGF frame only. */
  frameOnly?: boolean;
};

/**
 * First entry is the default: the guest photo kept exactly, enhanced, then framed.
 * Covers for culture looks reuse existing theme stills (no dedicated IGF photography yet).
 */
export const IGF_TEMPLATES: readonly IgfTemplate[] = [
  {
    slug: "original",
    look: "IGFOriginal",
    title: "Original",
    topic: "Your photo · IGF frame",
    blurb: "Your exact photo — same face, pose and background. Sharpened, light-balanced, then framed for IGF 2026.",
    cover: "/themes/guest-person.jpg",
    portrait: "center 30%",
    frameOnly: true,
  },
  {
    slug: "tchad",
    look: "IGFTchad",
    title: "Tchad",
    topic: "Bazin cobalt · or",
    blurb: "Chadian delegate look — cobalt and gold bazin riche, summit evening light.",
    cover: "/themes/dary/ndjamena.jpg",
    portrait: "center 22%",
  },
  {
    slug: "kenya",
    look: "IGFKenya",
    title: "Kenya",
    topic: "Shuka · beadwork",
    blurb: "Kenyan festive look — red checked shuka drape and beaded collar, Nairobi skyline at golden hour.",
    cover: "/themes/fgi-reseau.jpg",
    portrait: "center 22%",
  },
  {
    slug: "afrique",
    look: "IGFAfrique",
    title: "Africa",
    topic: "Kente · kitenge",
    blurb: "Pan-African conference elegance — tailored attire with kente or kitenge accents.",
    cover: "/themes/fgi-forum.jpg",
    portrait: "center 22%",
  },
];

export function isIgfToken(token?: string | null) {
  return (token || "").trim().toLowerCase() === IGF_PUBLIC_TOKEN;
}

export function igfLookTitles() {
  return IGF_TEMPLATES.map((item) => item.look);
}

export function igfTemplateByLook(look: string) {
  const needle = look.trim().toLowerCase();
  if (!needle) return undefined;
  return IGF_TEMPLATES.find(
    (item) =>
      item.look.toLowerCase() === needle ||
      item.slug.toLowerCase() === needle ||
      item.title.toLowerCase() === needle,
  );
}

export function isIgfLook(lookTitle: string) {
  return IGF_TEMPLATES.some((item) => item.look === lookTitle);
}

export function isIgfFrameOnlyLook(lookTitle: string) {
  return Boolean(igfTemplateByLook(lookTitle)?.frameOnly);
}

export function igfGuestPrompts() {
  return IGF_TEMPLATES.map((item) => ({ id: item.look, title: item.look, category: "IGF" }));
}

export const IGF_BRAND_JSON = JSON.stringify({
  frame: "igf",
  eventName: IGF_EVENT,
  subtitle: IGF_PLACE,
  primary: "#3D8B8B",
  showTitle: true,
});

export function igfGuestBooth() {
  return {
    id: "igf-event",
    name: "Booth IGF 2026",
    publicToken: IGF_PUBLIC_TOKEN,
    videoEnabled: false,
    captureMode: "camera_upload" as const,
    deliveryMode: "link",
    promptMode: "user_chooses",
    eventName: IGF_EVENT,
    subtitle: `${IGF_DATES} · ${IGF_PLACE}`,
    features: {
      camera: true,
      upload: true,
      video: false,
      frames_use: true,
      prompts_system: true,
      customer_portal: true,
    },
  };
}
