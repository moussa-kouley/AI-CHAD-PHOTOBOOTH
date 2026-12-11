import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import {
  DARY_AUDIENCES,
  DARY_GROUP_KINDS,
  audienceLabel,
  parseDaryAudience,
  resolveGroupKind,
  type DaryAudience,
  type DaryGroupKind,
} from "@/lib/dary-audience";
import {
  DARY_DATES,
  DARY_EDITION,
  DARY_PLACE,
  DARY_THEME,
  EVENT_PUBLIC_TOKEN,
  LOOK_PACKS,
  defaultPackForAudience,
  packsForAudience,
  parseDaryPack,
  templateCover,
  templatesForPack,
  type DaryPack,
} from "@/lib/dary-agenda";

const WHO_COVER: Record<DaryAudience, string> = {
  men: "/themes/dary/tibesti.jpg",
  women: "/themes/dary/women/ndjamena.jpg",
  kids: "/themes/dary/kids/parade.jpg",
  group: "/themes/dary/group/ndjamena.jpg",
};

const PACK_COVER: Partial<Record<DaryPack, string>> = {
  regions: "/themes/dary/ennedi.jpg",
  chad: "/themes/dary/ndjamena.jpg",
  africa: "/themes/dary/sara.jpg",
  world: "/themes/dary/abeche.jpg",
  scifi: "/themes/dary/scifi/tchadvr.jpg",
  movies: "/themes/dary/moundou.jpg",
  funny: "/themes/dary/guera.jpg",
  original: "/themes/dary/charibaguirmi.jpg",
  kids: "/themes/dary/kids/etoile.jpg",
};

const BOOTH_PEOPLE = [
  { src: "/themes/dary/women/ndjamena.jpg", label: "Femme · N’Djamena" },
  { src: "/themes/dary/tibesti.jpg", label: "Homme · Tibesti" },
  { src: "/themes/dary/group/ndjamena.jpg", label: "Groupe" },
  { src: "/themes/dary/kids/parade.jpg", label: "Enfant" },
] as const;

function lookHref(look: string, who: DaryAudience, pack: DaryPack, kind?: DaryGroupKind | null) {
  const base = `/kiosk/${EVENT_PUBLIC_TOKEN}?who=${encodeURIComponent(who)}&pack=${encodeURIComponent(pack)}&look=${encodeURIComponent(look)}`;
  return who === "group" && kind ? `${base}&kind=${encodeURIComponent(kind)}` : base;
}

function choiceHref(who: DaryAudience, pack: DaryPack, kind?: DaryGroupKind | null) {
  const base = `/dary?who=${encodeURIComponent(who)}&pack=${encodeURIComponent(pack)}`;
  const withKind = who === "group" && kind ? `${base}&kind=${encodeURIComponent(kind)}` : base;
  return `${withKind}#choix`;
}

function whoHref(who: DaryAudience) {
  return choiceHref(who, defaultPackForAudience(who), who === "group" ? "mix" : null).replace(
    "#choix",
    "#qui",
  );
}

export default async function DaryGuestPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) || {};
  const rawWho = typeof params.who === "string" ? params.who : "";
  const rawPack = typeof params.pack === "string" ? params.pack : "";
  const rawKind = typeof params.kind === "string" ? params.kind : "";
  const hasWho = Boolean(parseDaryAudience(rawWho));
  const selectedWho = parseDaryAudience(rawWho) || "women";
  const selectedKind = resolveGroupKind(selectedWho, rawKind);
  const availablePacks = packsForAudience(selectedWho);
  const selectedPack =
    parseDaryPack(rawPack) && availablePacks.some((item) => item.id === rawPack)
      ? (rawPack as DaryPack)
      : defaultPackForAudience(selectedWho);
  const looks = templatesForPack(selectedPack);
  const whoLabel = audienceLabel(selectedWho, selectedKind);
  const packLabel = LOOK_PACKS.find((item) => item.id === selectedPack)?.title || "Looks";
  const step = hasWho ? 2 : 1;

  return (
    <main className="home home-dary home-dary-kiosk">
      <span className="home-flag" aria-hidden="true" />
      <header className="home-bar">
        <BrandMark href="/" onDark />
        <div className="home-bar-end">
          <nav>
            <Link href="/">Produit</Link>
            <a href="#qui">Qui ?</a>
            <a href="#choix">Looks</a>
            <Link href={`/kiosk/${EVENT_PUBLIC_TOKEN}`}>Booth</Link>
          </nav>
          <Link className="home-nav-login" href="/login">
            Espace pro
          </Link>
        </div>
      </header>

      <section className="dary-hero dary-hero-compact">
        <img
          src="/brand/dary-hero.jpg?v=3"
          alt="Festival DARY, Place de la Nation, N’Djamena"
          className="dary-hero-image"
        />
        <div className="dary-hero-veil" aria-hidden="true" />
        <div className="dary-hero-copy">
          <p className="dary-hero-kicker">Festival culturel du Tchad · {DARY_EDITION}</p>
          <h1 className="dary-hero-brand">DARY</h1>
          <p className="dary-hero-theme">{DARY_THEME}</p>
          <p className="dary-hero-meta">
            <span>{DARY_DATES}</span>
            <span>{DARY_PLACE}</span>
          </p>
          <div className="dary-hero-cta">
            <Link className="btn btn-gold" href="#booth">
              Voir le booth
            </Link>
            <Link className="btn btn-ghost" href="#qui">
              Choisir mon look
            </Link>
          </div>
        </div>
      </section>

      <section id="booth" className="dary-booth" aria-label="Photobooth">
        <div className="dary-booth-stage">
          <div className="dary-booth-people">
            <div className="dary-booth-shell" aria-hidden="true">
              <span className="dary-booth-top" />
              <span className="dary-booth-flash" />
              <span className="dary-booth-lens" />
              <span className="dary-booth-stand" />
            </div>
            {BOOTH_PEOPLE.map((person, index) => (
              <figure
                key={person.src}
                className={`dary-booth-person dary-booth-person-${index + 1}`}
              >
                <img src={person.src} alt="" />
                <figcaption>{person.label}</figcaption>
              </figure>
            ))}
          </div>
          <div className="dary-booth-copy">
            <p className="eyebrow">Le booth</p>
            <h2>Prêts pour le flash</h2>
            <p>
              Exemples de looks — votre photo reste la seule source des personnes. Habits et lieu
              changent ; les visages restent les vôtres.
            </p>
            <Link className="btn btn-gold" href="#qui">
              C’est parti
            </Link>
          </div>
        </div>
      </section>

      <div className="dary-flow" aria-label="Parcours look">
        <ol className="dary-steps" aria-label="Étapes">
          <li data-on={step >= 1 ? "true" : undefined} data-done={step > 1 ? "true" : undefined}>
            <span>1</span>
            Qui
          </li>
          <li data-on={step >= 2 ? "true" : undefined}>
            <span>2</span>
            Look
          </li>
          <li>
            <span>3</span>
            Photo
          </li>
        </ol>

        <section id="qui" className="dary-pick dary-pick-who">
          <div className="dary-pick-head">
            <p className="eyebrow">Étape 1</p>
            <h2>Qui est sur la photo ?</h2>
          </div>
          <div className="dary-who-grid" role="list">
            {DARY_AUDIENCES.map((item) => (
              <Link
                key={item.id}
                className="dary-who-tile"
                href={whoHref(item.id)}
                data-who={item.id}
                data-on={selectedWho === item.id && hasWho ? "true" : undefined}
                role="listitem"
              >
                <img src={WHO_COVER[item.id]} alt="" />
                <span className="dary-who-veil" aria-hidden="true" />
                <span className="dary-who-meta">
                  <em>{item.hint}</em>
                  <strong>{item.title}</strong>
                </span>
              </Link>
            ))}
          </div>

          {selectedWho === "group" && hasWho ? (
            <div className="dary-group-kinds" role="tablist" aria-label="Type de groupe">
              <p className="dary-group-kinds-label">Type de groupe</p>
              <div className="dary-kind-row">
                {DARY_GROUP_KINDS.map((item) => (
                  <Link
                    key={item.id}
                    className="dary-kind-chip"
                    href={choiceHref(selectedWho, selectedPack, item.id)}
                    data-on={selectedKind === item.id ? "true" : undefined}
                    title={item.blurb}
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        <section id="choix" className="dary-pick dary-pick-looks">
          <div className="dary-pick-head">
            <p className="eyebrow">
              Étape 2 · {whoLabel}
              {hasWho ? ` · ${packLabel}` : ""}
            </p>
            <h2>Choisissez un look</h2>
            <p>Exemples de style — on n’ajoute personne sur votre photo.</p>
          </div>

          <div className="dary-pack-rail" role="tablist" aria-label="Catégories">
            {availablePacks.map((item) => (
              <Link
                key={item.id}
                className="dary-pack-tile"
                href={choiceHref(selectedWho, item.id, selectedKind)}
                data-on={selectedPack === item.id ? "true" : undefined}
              >
                <img src={PACK_COVER[item.id] || "/themes/dary/ndjamena.jpg"} alt="" />
                <span>{item.title}</span>
              </Link>
            ))}
          </div>

          <div className="dary-looks-grid">
            {looks.map((item) => {
              const cover = templateCover(item, selectedWho, selectedKind);
              return (
                <Link
                  key={item.slug}
                  className="dary-look-card"
                  href={lookHref(item.look, selectedWho, selectedPack, selectedKind)}
                >
                  <div className="dary-look-media">
                    <img
                      src={`${cover}?v=groupmix2-${selectedWho}-${selectedKind || "solo"}`}
                      alt=""
                      style={{ objectPosition: item.portrait }}
                    />
                    <div className="dary-look-shade" aria-hidden="true" />
                    <p className="dary-look-tag">{item.topic}</p>
                    <div className="dary-look-foot">
                      <h3>{item.title}</h3>
                      <span>{item.frameOnly ? "Cadre" : "Créer"}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <section className="dary-end dary-end-compact">
        <p className="dary-end-brand">DARY</p>
        <p className="dary-end-meta">
          {DARY_DATES} · {DARY_PLACE}
        </p>
        <p className="dary-end-meta">
          <Link href="/login">Connexion studio</Link>
          {" · "}
          <Link href="/">Abbaly PhotoBooth</Link>
        </p>
      </section>
    </main>
  );
}
