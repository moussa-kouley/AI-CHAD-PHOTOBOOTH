import { prisma } from "@/lib/db";
import { EVENT_PUBLIC_TOKEN, eventLookTitles } from "@/lib/dary-agenda";
import { IGF_BRAND_JSON, IGF_PUBLIC_TOKEN, IGF_SLUG, igfLookTitles, isIgfToken } from "@/lib/igf-agenda";

/** Omit printSettings so a missing column cannot break guest session creation. */
const boothSelect = {
  id: true,
  workspaceId: true,
  publicToken: true,
  isActive: true,
  promptMode: true,
  selectedPrompts: true,
  slug: true,
  name: true,
} as const;

type EventBoothSpec = {
  token: string;
  slug: string;
  workspaceName: string;
  boothName: string;
  locale: string;
  brand: string;
  looks: () => string[];
};

const DARY_SPEC: EventBoothSpec = {
  token: EVENT_PUBLIC_TOKEN,
  slug: "festival-dary-2026",
  workspaceName: "Festival DARY 2026",
  boothName: "Booth Festival DARY",
  locale: "fr",
  brand: JSON.stringify({
    frame: "poster",
    eventName: "Festival DARY",
    subtitle: "8e édition · N’Djamena",
    primary: "#E4A04A",
    showTitle: true,
  }),
  looks: eventLookTitles,
};

const IGF_SPEC: EventBoothSpec = {
  token: IGF_PUBLIC_TOKEN,
  slug: IGF_SLUG,
  workspaceName: "IGF 2026 Nairobi",
  boothName: "Booth IGF 2026",
  locale: "en",
  brand: IGF_BRAND_JSON,
  looks: igfLookTitles,
};

function specFor(token?: string | null) {
  return isIgfToken(token) ? IGF_SPEC : DARY_SPEC;
}

/** Public event booth row for a guest token (DARY by default, IGF for `igf2026`). */
export async function ensureEventBooth(token?: string | null) {
  const spec = specFor(token);
  const selectedPrompts = JSON.stringify(spec.looks());
  const live = {
    publicToken: spec.token,
    isActive: true,
    promptMode: "user_chooses" as const,
    selectedPrompts,
    videoEnabled: false,
  };

  const existing = await prisma.photobooth.findUnique({
    where: { publicToken: spec.token },
    select: boothSelect,
  });
  if (existing) {
    if (
      existing.isActive &&
      existing.promptMode === "user_chooses" &&
      existing.selectedPrompts === selectedPrompts
    ) {
      return existing;
    }
    return prisma.photobooth.update({
      where: { id: existing.id },
      data: live,
      select: boothSelect,
    });
  }

  const bySlug = await prisma.photobooth.findUnique({
    where: { slug: spec.slug },
    select: boothSelect,
  });
  if (bySlug) {
    return prisma.photobooth.update({
      where: { id: bySlug.id },
      data: live,
      select: boothSelect,
    });
  }

  const workspace = await prisma.workspace.create({
    data: {
      name: spec.workspaceName,
      credits: 99_999,
      locale: spec.locale,
    },
  });

  return prisma.photobooth.create({
    data: {
      workspaceId: workspace.id,
      name: spec.boothName,
      slug: spec.slug,
      publicToken: spec.token,
      promptMode: "user_chooses",
      selectedPrompts,
      videoEnabled: false,
      brand: spec.brand,
    },
    select: boothSelect,
  });
}
