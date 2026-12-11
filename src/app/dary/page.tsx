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

function lookHref(look: string, who: DaryAudience, pack: DaryPack, kind?: DaryGroupKind | null) {
  const base = `/kiosk/${EVENT_PUBLIC_TOKEN}?who=${encodeURIComponent(who)}&pack=${encodeURIComponent(pack)}&look=${encodeURIComponent(look)}`;
  return who === "group" && kind ? `${base}&kind=${encodeURIComponent(kind)}` : base;
}

function choiceHref(who: DaryAudience, pack: DaryPack, kind?: DaryGroupKind | null) {
  const base = `/dary?who=${encodeURIComponent(who)}&pack=${encodeURIComponent(pack)}`;
  const withKind = who === "group" && kind ? `${base}&kind=${encodeURIComponent(kind)}` : base;
  return `${withKind}#choix`;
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
            <Link className="btn btn-gold" href="#qui">
              Commencer
            </Link>
            <Link className="btn btn-ghost" href="/login">
              Espace pro
            </Link>
          </div>
        </div>
      </section>

      <section id="qui" className="dary-pick">
        <div className="dary-pick-head">
          <p className="eyebrow">Étape 1</p>
          <h2>Qui est sur la photo ?</h2>
        </div>
        <div className="dary-who-strip" role="list">
          {DARY_AUDIENCES.map((item) => (
            <Link
              key={item.id}
              className="dary-who-tap"
              href={choiceHref(
                item.id,
                defaultPackForAudience(item.id),
                item.id === "group" ? "mix" : null,
              )}
              data-who={item.id}
              data-on={selectedWho === item.id ? "true" : undefined}
              role="listitem"
            >
              <span className="dary-who-hint">{item.hint}</span>
              <strong>{item.title}</strong>
              <em>{item.titleEn}</em>
            </Link>
          ))}
        </div>

        {selectedWho === "group" ? (
          <div className="dary-group-kinds" role="tablist" aria-label="Type de groupe">
            <p className="dary-group-kinds-label">Quel groupe ?</p>
            <div className="dary-pack-links">
              {DARY_GROUP_KINDS.map((item) => (
                <Link
                  key={item.id}
                  className="dary-audience-chip"
                  href={choiceHref(selectedWho, selectedPack, item.id)}
                  data-on={selectedKind === item.id ? "true" : undefined}
                  title={item.blurb}
                >
                  {item.title}
                </Link>
              ))}
            </div>
            <p className="dary-group-kinds-hint">
              {DARY_GROUP_KINDS.find((item) => item.id === selectedKind)?.blurb ||
                "Chaque personne garde son âge — habits différents selon le rôle."}
            </p>
          </div>
        ) : null}
      </section>

      <section id="choix" className="dary-pick dary-pick-looks">
        <div className="dary-pick-head">
          <p className="eyebrow">
            Étape 2 · {whoLabel} · {packLabel}
          </p>
          <h2>Choisissez un look</h2>
          <p>
            Les images sont des exemples de style (habits + lieu). Votre photo reste la seule source des personnes — on n’ajoute personne.
          </p>
        </div>

        <div className="dary-pack-links" role="tablist" aria-label="Catégories">
          {availablePacks.map((item) => (
            <Link
              key={item.id}
              className="dary-audience-chip"
              href={choiceHref(selectedWho, item.id, selectedKind)}
              data-on={selectedPack === item.id ? "true" : undefined}
            >
              {item.title}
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
                </div>
                <div className="dary-look-copy">
                  <p className="dary-look-sample">Exemple</p>
                  <h3>{item.title}</h3>
                  <p>{item.blurb}</p>
                  <span>
                    {item.frameOnly ? "Cadre seulement" : `Créer · ${whoLabel}`}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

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
