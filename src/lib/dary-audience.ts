/** Who is in the photo — drives wardrobe, tone, and which looks are offered. */

export type DaryAudience = "men" | "women" | "kids" | "group";

/** When audience is group — wardrobe preference for people already in the photo. */
export type DaryGroupKind =
  | "family"
  | "young"
  | "elderly"
  | "women"
  | "men"
  | "mix";

export const DARY_AUDIENCES = [
  {
    id: "men" as const,
    title: "Homme",
    titleEn: "Men",
    blurb: "Portrait individuel — habits d’homme, élégance de fête.",
    hint: "1 personne",
  },
  {
    id: "women" as const,
    title: "Femme",
    titleEn: "Women",
    blurb: "Portrait individuel — robes, foulards et bijoux de fête.",
    hint: "1 personne",
  },
  {
    id: "kids" as const,
    title: "Enfant",
    titleEn: "Kids",
    blurb: "Mondes imaginés pour enfants — couleurs, jeux, fête DARY.",
    hint: "Enfant",
  },
  {
    id: "group" as const,
    title: "Groupe",
    titleEn: "Group",
    blurb: "Plusieurs personnes déjà sur la photo — habits selon le type de groupe.",
    hint: "Groupe 2+",
  },
] as const;

export const DARY_GROUP_KINDS = [
  {
    id: "family" as const,
    title: "Famille",
    titleEn: "Family",
    hint: "Si enfants présents",
    blurb: "Exemple seulement — n’ajoute pas d’enfants s’ils ne sont pas sur la photo.",
  },
  {
    id: "young" as const,
    title: "Jeunes",
    titleEn: "Young",
    hint: "Jeunes déjà là",
    blurb: "Habits jeunes pour les personnes déjà sur la photo — n’ajoute personne.",
  },
  {
    id: "elderly" as const,
    title: "Aînés",
    titleEn: "Elderly",
    hint: "Seniors déjà là",
    blurb: "Habits dignes pour les aînés déjà sur la photo — n’ajoute personne.",
  },
  {
    id: "women" as const,
    title: "Femmes",
    titleEn: "Women only",
    hint: "Femmes déjà là",
    blurb: "Habits de femmes pour celles déjà sur la photo — n’ajoute personne.",
  },
  {
    id: "men" as const,
    title: "Hommes",
    titleEn: "Men only",
    hint: "Hommes déjà là",
    blurb: "Habits d’hommes pour ceux déjà sur la photo — n’ajoute personne.",
  },
  {
    id: "mix" as const,
    title: "Mixte",
    titleEn: "Mixed",
    hint: "Groupe varié",
    blurb: "Exemple de groupes différents — habits selon les personnes déjà sur votre photo.",
  },
] as const;

export function parseDaryAudience(value?: string | null): DaryAudience | null {
  const needle = (value || "").trim().toLowerCase();
  if (!needle) return null;
  if (needle === "mixed") return "group";
  return DARY_AUDIENCES.find((item) => item.id === needle)?.id || null;
}

export function parseDaryGroupKind(value?: string | null): DaryGroupKind | null {
  const needle = (value || "").trim().toLowerCase();
  if (!needle) return null;
  if (needle === "family-kids" || needle === "famille") return "family";
  if (needle === "seniors" || needle === "old") return "elderly";
  if (needle === "girls" || needle === "women-only") return "women";
  if (needle === "boys" || needle === "men-only") return "men";
  if (needle === "mixed" || needle === "all") return "mix";
  return DARY_GROUP_KINDS.find((item) => item.id === needle)?.id || null;
}

export function resolveGroupKind(
  audience: DaryAudience | null,
  value?: string | null,
): DaryGroupKind | null {
  if (audience !== "group") return null;
  return parseDaryGroupKind(value) || "mix";
}

const CAST =
  " CAST LOCK: keep the exact same people already in the guest photo — same count, same ages, same faces. NEVER invent or add children, adults, partners, or extras to “complete” a regional look. NEVER remove anyone. NEVER copy faces from example/preview images. Identity and cast-count beat wardrobe: Men/Women garment lines are optional catalog only for people already present.";

function groupWardrobeDirective(kind: DaryGroupKind): string {
  switch (kind) {
    case "family":
      return `${CAST} GROUP STYLE: family wardrobe for whoever is already present. If children are already in the photo, dress them in kid-sized festive clothes for THIS region and dress adults in adult cuts. If there are NO children in the photo, do NOT invent any — only dress the adults present. Keep every face identical to the upload. Distinct outfits per person, coordinated regional colours.`;
    case "young":
      return `${CAST} GROUP STYLE: youthful festive cuts of THIS region’s clothes for the people already present. Men’s cuts for men, women’s for women. Do not invent teens or remove elders if they are already in the photo — dress whoever is there. Faces stay the uploaded people.`;
    case "elderly":
      return `${CAST} GROUP STYLE: dignified classic festive attire of THIS region for the people already present. Keep real age, wrinkles, grey hair — never rejuvenate into different faces. Do not invent seniors or remove younger people if they are already in the photo.`;
    case "women":
      return `${CAST} GROUP STYLE: women’s festive attire of THIS region for each woman already present — coordinated, not clones. Foulard/jewellery must not cover or replace faces. Do not invent women or remove men if men are already in the photo — dress men in men’s attire rather than deleting them.`;
    case "men":
      return `${CAST} GROUP STYLE: men’s festive attire of THIS region for each man already present — coordinated, not clones. Do not invent men or remove women if women are already in the photo — dress women in women’s attire rather than deleting them.`;
    case "mix":
      return `${CAST} GROUP STYLE: dress each person already present for THIS region — men in men’s wear, women in women’s wear, children (only if already present) in kid-sized wear, elders in classic cuts. Every face must match the upload. Distinct outfits, coordinated palette.`;
    default:
      return CAST;
  }
}

/** Extra prompt text layered on the chosen look. */
export function audienceDirective(
  audience: DaryAudience,
  groupKind?: DaryGroupKind | null,
): string {
  switch (audience) {
    case "men":
      return `${CAST} AUDIENCE preference: men’s wardrobe for THIS look/region. Keep every person already in the photo — if more than one person is present, keep them all. Do not invent people.`;
    case "women":
      return `${CAST} AUDIENCE preference: women’s wardrobe for THIS look/region — foulard/jewellery must not cover the face. Keep every person already in the photo. Do not invent people.`;
    case "kids":
      return `${CAST} AUDIENCE preference: child wardrobe for THIS look. Keep the same child faces and ages already in the photo — never age them into adults, never invent extra children. Soft safe festival light. Chad flag accents if any are blue, yellow and red only.`;
    case "group":
      return ` AUDIENCE: group look for the people already photographed. All clearly visible, waist-up, no cropped heads.${groupWardrobeDirective(groupKind || "mix")}`;
    default:
      return CAST;
  }
}

export function audienceUsesKidsLooks(audience: DaryAudience | null) {
  return audience === "kids";
}

export function audienceLabel(
  audience: DaryAudience | null,
  groupKind?: DaryGroupKind | null,
) {
  if (!audience) return "Portrait";
  if (audience === "group") {
    const kind = DARY_GROUP_KINDS.find((item) => item.id === (groupKind || "mix"));
    return kind ? `Groupe · ${kind.title}` : "Groupe";
  }
  return DARY_AUDIENCES.find((item) => item.id === audience)?.title || "Portrait";
}
