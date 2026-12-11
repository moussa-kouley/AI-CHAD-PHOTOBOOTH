/** Festival DARY 2026 — public guest booth (no login). */

import type { DaryAudience, DaryGroupKind } from "./dary-audience";

export const DARY_DATES = "19 décembre 2026 – 3 janvier 2027";
export const DARY_DATES_SHORT = "19 DÉC 2026 – 3 JAN 2027";
export const DARY_PLACE = "Place de la Nation, N’Djamena";
export const DARY_EDITION = "8e édition";
export const DARY_THEME = "Nos cultures, notre force, notre avenir";

/** Public kiosk token — guests enter here without creating an account. */
export const EVENT_PUBLIC_TOKEN = "dary2026";

export type DaryPack =
  | "regions"
  | "kids"
  | "chad"
  | "africa"
  | "world"
  | "scifi"
  | "movies"
  | "funny"
  | "original";

export type DaryTemplate = {
  slug: string;
  look: string;
  title: string;
  topic: string;
  blurb: string;
  cover: string;
  guest: string;
  portrait: string;
  pack: DaryPack;
  covers?: Partial<Record<Exclude<DaryAudience, "men" | "kids">, string>>;
  /** Extra covers when audience is group (family with kids, elders, etc.). */
  groupCovers?: Partial<Record<DaryGroupKind, string>>;
  /** Skip AI — keep the guest photo and only apply the DARY frame. */
  frameOnly?: boolean;
  audience?: "kids" | "all";
};

export const LOOK_PACKS = [
  { id: "regions" as const, title: "Régions", hint: "Tchad" },
  { id: "chad" as const, title: "Tchad", hint: "Général" },
  { id: "africa" as const, title: "Afrique", hint: "Continent" },
  { id: "world" as const, title: "Monde", hint: "Voyage" },
  { id: "scifi" as const, title: "Sci-Fi", hint: "Futur" },
  { id: "movies" as const, title: "Cinéma", hint: "Film" },
  { id: "funny" as const, title: "Fun", hint: "Drôle" },
  { id: "original" as const, title: "Cadre", hint: "Photo seule" },
  { id: "kids" as const, title: "Enfants", hint: "Kids" },
] as const;

function region(
  slug: string,
  look: string,
  title: string,
  topic: string,
  blurb: string,
  coverSlug: string,
  portrait = "center 22%",
): DaryTemplate {
  const cover = `/themes/dary/${coverSlug}.jpg`;
  return {
    slug,
    look,
    title,
    topic,
    blurb,
    cover,
    guest: cover,
    portrait,
    pack: "regions",
    covers: {
      women: `/themes/dary/women/${coverSlug}.jpg`,
      group: `/themes/dary/group/${coverSlug}.jpg`,
    },
    groupCovers: {
      family: `/themes/dary/family/${coverSlug}.jpg`,
      young: `/themes/dary/young/${coverSlug}.jpg`,
      elderly: `/themes/dary/elderly/${coverSlug}.jpg`,
      women: `/themes/dary/women-group/${coverSlug}.jpg`,
      men: `/themes/dary/men-group/${coverSlug}.jpg`,
      mix: `/themes/dary/group/${coverSlug}.jpg`,
    },
    audience: "all",
  };
}

/** More Chad regions — authentic clothes + place. */
export const EVENT_TEMPLATES: readonly DaryTemplate[] = [
  region("ndjamena", "Ndjamena", "N’Djamena", "Bazin riche · cobalt", "Capitale — grand boubou bazin brillant, broderie or (pas de pagne sud).", "ndjamena"),
  region("abeche", "Abeche", "Abéché", "Jalabiya · tobe Ouaddaï", "Est sultanat — jalabiya bordeaux/ocre + tobe drapée (pas de bazin cobalt).", "abeche"),
  region("kanem", "Kanem", "Kanem", "Tunique Kanembou", "Bornou — tunique brodée poitrine sur pantalon, robe claire.", "kanem", "center 20%"),
  region("moundou", "Moundou", "Moundou", "Complets · wax", "Sud Logone — complets/pagne wax, aucun chèche ni gandoura blanche.", "moundou"),
  region("sara", "Sara", "Sara", "Coton tissé · cauris", "Sud Sara — coton géométrique, perles et cauris (pas de bazin).", "sara"),
  region("tibesti", "Tibesti", "Tibesti", "Darrah · kadamoul", "Toubou Teda — robe simple + long kadamoul, presque sans broderie.", "tibesti", "center 20%"),
  region("ennedi", "Ennedi", "Ennedi", "Zaghawa · indigo", "Hauts plateaux — crème/indigo, peu de bijoux (perles/ambre).", "ennedi"),
  region("guera", "Guera", "Guéra", "Hadjeray · terre", "Massif — boubou matte ocre/terracotta, pagne rouge-indigo.", "guera"),
  region("batha", "Batha", "Batha", "Kaftan Sahel", "Pastoral — gandoura courte sable + bande indigo, foulards.", "batha"),
  region("sarh", "Sarh", "Sarh", "Festa Moyen-Chari", "Sud — chemise festa jaune-turquoise-rouge, pagne de danse.", "sarh"),
  region("borkou", "Borkou", "Borkou", "Gorane · cuir", "Faya — gandoura sable, kadamoul, accents cuir d’éleveur.", "tibesti", "center 20%"),
  region("lac", "Lac", "Lac", "Rive · roseau", "Bol — tunique légère tons roseau/vert d’eau, petit bonnet.", "kanem", "center 20%"),
  region("salamat", "Salamat", "Salamat", "Savane · rouille", "Sud-est — boubou brun-rouille mat, pagne ocre-vert feuille.", "guera"),
  region("wadifira", "WadiFira", "Wadi Fira", "Safran · Darfour", "Biltine — robe safran brodée, tobe rouge-safran.", "abeche"),
  region("mayokebbi", "MayoKebbi", "Mayo-Kebbi", "Massa · fleuve", "Bongor — chemise courte + pagne vert-jaune-rouge, pas de turban.", "moundou"),
  region("mandoul", "Mandoul", "Mandoul", "Bandes · cauris", "Koumra — tunicot coton à bandes, pagne et cauris.", "sara"),
  region("tandjile", "Tandjile", "Tandjilé", "Complets Laï", "Logone — complets assortis wax, gele, sans robe du nord.", "moundou"),
  region("sila", "Sila", "Sila", "Ocre · Goz Beida", "Est — robe ocre/bordeaux, tobe Sahel (frontière Ouaddaï).", "abeche"),
  region("charibaguirmi", "ChariBaguirmi", "Chari-Baguirmi", "Cour Bagirmi", "Massenya — boubou crème/vert doux, broderie de cour retenue.", "charibaguirmi"),
  region("hadjerlamis", "HadjerLamis", "Hadjer-Lamis", "Sable · foulard", "Massakory — robe sable, foulards jaune et rouge.", "batha"),
  region("doba", "Doba", "Doba", "Teal · Logone", "Sud — chemise teal-jaune, pagne vif (ville coton).", "moundou"),
  region("amtiman", "AmTiman", "Am Timan", "Marché · vert", "Salamat — boubou vert feuille, pagne de marché.", "guera"),
];

export const KIDS_TEMPLATES: readonly DaryTemplate[] = [
  {
    slug: "parade",
    look: "Parade",
    title: "Parade",
    topic: "Défilé DARY",
    blurb: "Mini-boubou ou pagne joyeux — défilé sous les couleurs DARY.",
    cover: "/themes/dary/kids/parade.jpg",
    guest: "/themes/dary/kids/parade.jpg",
    portrait: "center 18%",
    pack: "kids",
    audience: "kids",
  },
  {
    slug: "etoile",
    look: "Etoile",
    title: "Étoile",
    topic: "Nuit magique",
    blurb: "Ciel du Sahel, lanternes et tenue indigo-or pour rêver.",
    cover: "/themes/dary/kids/etoile.jpg",
    guest: "/themes/dary/kids/etoile.jpg",
    portrait: "center 18%",
    pack: "kids",
    audience: "kids",
  },
  {
    slug: "rivage",
    look: "Rivage",
    title: "Rivage",
    topic: "Jeux du Logone",
    blurb: "Coton coloré au bord de l’eau — jeux et soleil du sud.",
    cover: "/themes/dary/kids/rivage.jpg",
    guest: "/themes/dary/kids/rivage.jpg",
    portrait: "center 20%",
    pack: "kids",
    audience: "kids",
  },
  {
    slug: "conte",
    look: "Conte",
    title: "Conte",
    topic: "Conte de village",
    blurb: "Cour de laterite — comme le début d’un conte tchadien.",
    cover: "/themes/dary/kids/conte.jpg",
    guest: "/themes/dary/kids/conte.jpg",
    portrait: "center 18%",
    pack: "kids",
    audience: "kids",
  },
  {
    slug: "sable",
    look: "Sable",
    title: "Sable",
    topic: "Aventure dunes",
    blurb: "Tunique crème et indigo — petite aventure dans le désert.",
    cover: "/themes/dary/kids/sable.jpg",
    guest: "/themes/dary/kids/sable.jpg",
    portrait: "center 18%",
    pack: "kids",
    audience: "kids",
  },
  {
    slug: "tambour",
    look: "Tambour",
    title: "Tambour",
    topic: "Danse & fête",
    blurb: "Couleurs du drapeau — rythme, danse et joie DARY.",
    cover: "/themes/dary/kids/tambour.jpg",
    guest: "/themes/dary/kids/tambour.jpg",
    portrait: "center 18%",
    pack: "kids",
    audience: "kids",
  },
];

function packLook(
  pack: DaryPack,
  slug: string,
  look: string,
  title: string,
  topic: string,
  blurb: string,
  cover: string,
  portrait = "center 22%",
  frameOnly = false,
): DaryTemplate {
  return {
    slug,
    look,
    title,
    topic,
    blurb,
    cover,
    guest: cover,
    portrait,
    pack,
    frameOnly: frameOnly || undefined,
    audience: "all",
  };
}

export const CHAD_TEMPLATES: readonly DaryTemplate[] = [
  packLook("chad", "tchad", "TchadLook", "Tchad", "Bleu · jaune · rouge", "Boubou/bazin aux couleurs du drapeau (bleu, jaune, rouge).", "/themes/fgi-tchad.jpg"),
  packLook("chad", "sahel", "SahelLook", "Sahel", "Gandoura · dunes", "Gandoura sable et bande indigo, horizon sahelien.", "/themes/fgi-sahel.jpg", "center 28%"),
  packLook("chad", "nation", "NationLook", "Nation", "Bazin cérémoniel", "Bazin cobalt et or à la Place de la Nation.", "/themes/fgi-forum.jpg"),
];

export const AFRICA_TEMPLATES: readonly DaryTemplate[] = [
  packLook("africa", "lagos", "Lagos", "Lagos", "Nigeria", "Énergie nocturne, style urbain africain contemporain.", "/themes/fgi-jeunesse.jpg"),
  packLook("africa", "dakar", "Dakar", "Dakar", "Sénégal", "Élégance atlantique, cotons et lumière de corniche.", "/themes/fgi-sahel.jpg", "center 26%"),
  packLook("africa", "nairobi", "Nairobi", "Nairobi", "Kenya", "Ville haute et savane en fond — look moderne africain.", "/themes/fgi-reseau.jpg"),
  packLook("africa", "cairo", "Cairo", "Le Caire", "Égypte", "Soirée nilotique, or doux et pierre ancienne.", "/themes/fgi-forum.jpg"),
];

export const WORLD_TEMPLATES: readonly DaryTemplate[] = [
  packLook("world", "paris", "Paris", "Paris", "Quai · soir", "Quai de Seine, lumière bleue, élégance voyage.", "/themes/fgi-cover.jpg"),
  packLook("world", "tokyo", "Tokyo", "Tokyo", "Pluie · néon", "Rues brillantes sous la pluie, style ciné nocturne.", "/themes/fgi-ia.jpg"),
  packLook("world", "newyork", "NewYork", "New York", "Skyline", "Soirée urbaine, skyline floue, look magazine.", "/themes/fgi-cyber.jpg"),
  packLook("world", "dubai", "Dubai", "Dubaï", "Or · nuit", "Marina dorée, lumière chaude de nuit.", "/themes/fgi-sahel.jpg", "center 24%"),
];

export const SCIFI_TEMPLATES: readonly DaryTemplate[] = [
  packLook("scifi", "tchadvr", "TchadVR", "Tchad VR", "XR · HUD", "Lunettes neurales cyan, combinaison tech, carte du Tchad — même visage.", "/themes/dary/scifi/tchadvr.jpg"),
  packLook("scifi", "orbital", "Orbital", "Orbit", "Espace", "Combinaison légère, station orbitale, même visage.", "/themes/fgi-cyber.jpg"),
  packLook("scifi", "neoncity", "NeonCity", "Neon City", "Futur", "Ville futuriste, lumières douces, look sci-fi photoréaliste.", "/themes/fgi-ia.jpg"),
  packLook("scifi", "hologlow", "HoloGlow", "Holo", "XR", "Prop holographique fin, visage toujours lisible.", "/themes/fgi-reseau.jpg"),
  packLook("scifi", "mars", "Mars", "Mars", "Rouge", "Horizon martien, tenue d’exploration légère.", "/themes/fgi-sahel.jpg", "center 30%"),
];

export const MOVIE_TEMPLATES: readonly DaryTemplate[] = [
  packLook("movies", "premiere", "Premiere", "Red Carpet", "Première", "Tapis rouge, flashs doux, glamour de première.", "/themes/fgi-jeunesse.jpg"),
  packLook("movies", "noir", "NoirFilm", "Film Noir", "Ciné noir", "Contraste fort, trench ou robe, ambiance 1940s.", "/themes/fgi-cyber.jpg"),
  packLook("movies", "action", "ActionHero", "Action", "Héros", "Look héros d’action, lumière dramatique, même visage.", "/themes/fgi-cover.jpg"),
  packLook("movies", "royalty", "Royalty", "Royal", "Cour", "Costume de cour cinématographique, or et velours.", "/themes/fgi-forum.jpg"),
];

export const FUNNY_TEMPLATES: readonly DaryTemplate[] = [
  packLook("funny", "starchef", "StarChef", "Chef star", "Cuisine", "Toque et veste de chef, sourire de plateau TV.", "/themes/fgi-ecole.jpg"),
  packLook("funny", "rockstar", "RockStar", "Rockstar", "Scène", "Look scène rock, lumières de concert, fun photoréaliste.", "/themes/fgi-jeunesse.jpg"),
  packLook("funny", "superfan", "SuperFan", "Super fan", "Sport", "Écharpe et couleurs de fête, énergie de stade.", "/themes/fgi-tchad.jpg"),
  packLook("funny", "tourist", "Tourist", "Touriste VIP", "Voyage", "Look voyageur chic un peu excessif, humour doux.", "/themes/fgi-sahel.jpg", "center 26%"),
];

export const ORIGINAL_TEMPLATES: readonly DaryTemplate[] = [
  packLook(
    "original",
    "cadre",
    "Cadre",
    "Cadre DARY",
    "Photo originale",
    "Garde votre photo telle quelle — seul le cadre Festival DARY est ajouté.",
    "/brand/dary-festival.jpg",
    "center 40%",
    true,
  ),
];

export const ALL_EVENT_TEMPLATES: readonly DaryTemplate[] = [
  ...EVENT_TEMPLATES,
  ...KIDS_TEMPLATES,
  ...CHAD_TEMPLATES,
  ...AFRICA_TEMPLATES,
  ...WORLD_TEMPLATES,
  ...SCIFI_TEMPLATES,
  ...MOVIE_TEMPLATES,
  ...FUNNY_TEMPLATES,
  ...ORIGINAL_TEMPLATES,
];

export function templateCover(
  item: DaryTemplate,
  audience?: DaryAudience | null,
  groupKind?: DaryGroupKind | null,
) {
  if (audience === "group") {
    const kind = groupKind || "mix";
    return item.groupCovers?.[kind] || item.covers?.group || item.cover;
  }
  if (!audience || audience === "men" || audience === "kids") return item.cover;
  return item.covers?.[audience] || item.cover;
}

export function templateGuest(
  item: DaryTemplate,
  audience?: DaryAudience | null,
  groupKind?: DaryGroupKind | null,
) {
  return templateCover(item, audience, groupKind);
}

export function eventLookTitles() {
  return [...new Set(ALL_EVENT_TEMPLATES.map((item) => item.look))];
}

export function eventTemplateByLook(look: string) {
  const needle = look.trim().toLowerCase();
  return ALL_EVENT_TEMPLATES.find(
    (item) =>
      item.look.toLowerCase() === needle ||
      item.slug.toLowerCase() === needle ||
      item.title.toLowerCase() === needle,
  );
}

export function parseDaryPack(value?: string | null): DaryPack | null {
  const needle = (value || "").trim().toLowerCase();
  if (!needle) return null;
  return LOOK_PACKS.find((item) => item.id === needle)?.id || null;
}

export function templatesForPack(pack: DaryPack) {
  return ALL_EVENT_TEMPLATES.filter((item) => item.pack === pack);
}

export function templatesForAudience(audience?: string | null) {
  if (audience === "kids") return [...KIDS_TEMPLATES, ...ORIGINAL_TEMPLATES];
  return ALL_EVENT_TEMPLATES.filter((item) => item.pack !== "kids");
}

export function defaultPackForAudience(audience?: string | null): DaryPack {
  return audience === "kids" ? "kids" : "regions";
}

export function packsForAudience(audience?: string | null) {
  if (audience === "kids") {
    return LOOK_PACKS.filter((item) => item.id === "kids" || item.id === "original" || item.id === "funny");
  }
  return LOOK_PACKS.filter((item) => item.id !== "kids");
}

export function eventGuestPrompts() {
  return eventLookTitles().map((look) => {
    const template = eventTemplateByLook(look);
    const category =
      template?.pack === "kids"
        ? "DaryKids"
        : template?.pack === "original"
          ? "DaryFrame"
          : template?.pack === "regions" || template?.pack === "chad"
            ? "Dary"
            : template?.pack === "africa"
              ? "Africa"
              : template?.pack === "world"
                ? "World"
                : template?.pack === "scifi"
                  ? "SciFi"
                  : template?.pack === "movies"
                    ? "Movies"
                    : template?.pack === "funny"
                      ? "Funny"
                      : "Dary";
    return { id: look, title: look, category };
  });
}

export function eventGuestBooth() {
  return {
    id: "dary-event",
    name: "Booth Festival DARY",
    publicToken: EVENT_PUBLIC_TOKEN,
    videoEnabled: false,
    captureMode: "camera_upload" as const,
    deliveryMode: "link",
    promptMode: "user_chooses",
    eventName: "Festival DARY",
    subtitle: `${DARY_EDITION} · Qui êtes-vous ?`,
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

export function isChadianWardrobeLook(lookTitle: string) {
  const template = eventTemplateByLook(lookTitle);
  return template?.pack === "regions" || template?.pack === "chad" || template?.pack === "kids";
}

export function isFrameOnlyLook(lookTitle: string) {
  return Boolean(eventTemplateByLook(lookTitle)?.frameOnly) || lookTitle === "Cadre";
}
