import { prisma } from "@/lib/db";
import { EVENT_PUBLIC_TOKEN, eventLookTitles } from "@/lib/dary-agenda";

const SLUG = "festival-dary-2026";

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

export async function ensureEventBooth() {
  const selectedPrompts = JSON.stringify(eventLookTitles());
  const live = {
    publicToken: EVENT_PUBLIC_TOKEN,
    isActive: true,
    promptMode: "user_chooses" as const,
    selectedPrompts,
    videoEnabled: false,
  };

  const existing = await prisma.photobooth.findUnique({
    where: { publicToken: EVENT_PUBLIC_TOKEN },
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
    where: { slug: SLUG },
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
      name: "Festival DARY 2026",
      credits: 99_999,
      locale: "fr",
    },
  });

  return prisma.photobooth.create({
    data: {
      workspaceId: workspace.id,
      name: "Booth Festival DARY",
      slug: SLUG,
      publicToken: EVENT_PUBLIC_TOKEN,
      promptMode: "user_chooses",
      selectedPrompts,
      videoEnabled: false,
      brand: JSON.stringify({
        frame: "poster",
        eventName: "Festival DARY",
        subtitle: "8e édition · N’Djamena",
        primary: "#E4A04A",
        showTitle: true,
      }),
    },
    select: boothSelect,
  });
}
