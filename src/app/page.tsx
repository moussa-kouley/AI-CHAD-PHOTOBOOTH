import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { HomeHeroMoments } from "@/components/home-hero-moments";
import { HomeSessionCta } from "@/components/home-session-cta";
import { BRAND } from "@/lib/brand";
import { DARY_DATES, DARY_EDITION, DARY_PLACE, DARY_THEME, EVENT_PUBLIC_TOKEN } from "@/lib/dary-agenda";
import {
  IGF_CITY,
  IGF_DATES,
  IGF_EVENT,
  IGF_LOGOS,
  IGF_PUBLIC_TOKEN,
  IGF_THEME,
  IGF_THEME_TAIL,
  IGF_TITLE,
  IGF_VENUE,
} from "@/lib/igf-agenda";

const GALLERY = [
  { src: "/themes/nation.webp", title: "Nation" },
  { src: "/themes/forum.webp", title: "Forum" },
  { src: "/themes/harvest.webp", title: "Sahel" },
  { src: "/themes/orbit.webp", title: "Orbit" },
  { src: "/themes/hearth.webp", title: "Gala" },
  { src: "/themes/signal.webp", title: "Signal" },
  { src: "/themes/astro.webp", title: "Astro" },
  { src: "/themes/flight.webp", title: "Vol" },
] as const;

export default async function HomePage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) || {};
  if (typeof params.who === "string" || typeof params.pack === "string") {
    const q = new URLSearchParams();
    for (const key of ["who", "pack", "kind"] as const) {
      const value = params[key];
      if (typeof value === "string" && value) q.set(key, value);
    }
    redirect(`/dary${q.toString() ? `?${q}` : ""}#choix`);
  }

  return (
    <main className="saas-home saas-home-alive">
      <span className="saas-flag" aria-hidden="true" />

      <header className="saas-bar">
        <BrandMark href="/" />
        <div className="saas-bar-end">
          <nav aria-label="Principal">
            <a href="#events">Événements</a>
            <a href="#booth">Booth</a>
            <a href="#moments">Moments</a>
            <a href="#produit">Produit</a>
            <a href="#portes">Accès</a>
          </nav>
          <Link className="btn btn-gold saas-login" href="/login">
            Connexion
          </Link>
        </div>
      </header>

      <section className="saas-hero" aria-label={BRAND.name}>
        <HomeHeroMoments />

        <div className="saas-hero-stage" aria-hidden="true">
          <span className="saas-hero-orb saas-hero-orb-a" />
          <span className="saas-hero-orb saas-hero-orb-b" />
          <span className="saas-hero-orb saas-hero-orb-c" />
          <span className="saas-confetti" />
        </div>

        <img
          className="saas-mascot saas-mascot-a"
          src="/brand/mascot-camera.svg"
          alt=""
          aria-hidden="true"
        />
        <img
          className="saas-mascot saas-mascot-b saas-mascot-round"
          src="/brand/mascot-visor.jpg"
          alt=""
          aria-hidden="true"
        />
        <img
          className="saas-mascot saas-mascot-photo"
          src="/themes/hearth.webp"
          alt=""
          aria-hidden="true"
        />
        <img
          className="saas-mascot saas-mascot-sticker"
          src="/brand/mascot-camera.jpg"
          alt=""
          aria-hidden="true"
        />

        <div className="saas-hero-copy">
          <h1 className="saas-hero-brand">
            <img src={`${BRAND.crestDark}?v=3`} alt={BRAND.short} className="saas-hero-logo" />
            <span className="saas-hero-product">{BRAND.product}</span>
          </h1>
          <p className="saas-hero-line">Gardez votre visage. Changez le lieu.</p>
          <p className="saas-hero-sub">
            Une nuit gala Sahel — booth IA, looks tchadiens, souvenirs en un clin d’œil.
          </p>
          <div className="saas-hero-cta">
            <Link className="btn btn-gold" href="/dary">
              Entrer dans le booth
            </Link>
            <Link className="btn btn-ghost" href="#moments">
              Voir les looks
            </Link>
          </div>
          <HomeSessionCta />
        </div>
      </section>

      <section id="events" className="saas-events" aria-label="Booths publics">
        <div className="saas-events-head">
          <p className="eyebrow">Booths en direct · Live booths</p>
          <h2>Entrez sans compte</h2>
          <p>Deux événements ouverts à tous — choisissez le vôtre et prenez la photo.</p>
        </div>
        <div className="saas-events-grid">
          <article className="event-card event-card-dary">
            <div className="event-card-brand">
              <img src="/brand/dary-festival.jpg" alt="Festival DARY" className="event-card-crest" />
              <div>
                <p className="event-card-kicker">Festival culturel du Tchad · {DARY_EDITION}</p>
                <h3>Festival DARY</h3>
              </div>
            </div>
            <p className="event-card-theme">{DARY_THEME}</p>
            <p className="event-card-meta">
              <b>{DARY_DATES}</b>
              <span>{DARY_PLACE}</span>
            </p>
            <div className="event-card-cta">
              <Link className="btn btn-gold" href="/dary">
                Choisir un look
              </Link>
              <Link className="btn btn-ghost" href={`/kiosk/${EVENT_PUBLIC_TOKEN}`}>
                Ouvrir le booth
              </Link>
            </div>
          </article>

          <article className="event-card event-card-igf">
            <div className="event-card-logos">
              <img src={IGF_LOGOS.un} alt="Internet Governance Forum" />
              <img src={IGF_LOGOS.event} alt="IGF 2026 Kenya" className="event-card-logo-hero" />
              <img src={IGF_LOGOS.yigf} alt="Chad Youth Internet Governance Forum" />
            </div>
            <p className="event-card-kicker">{IGF_EVENT} · Nairobi</p>
            <h3>{IGF_TITLE}</h3>
            <p className="event-card-theme">
              {IGF_THEME} — {IGF_THEME_TAIL}
            </p>
            <p className="event-card-meta">
              <b>{IGF_DATES}</b>
              <span>
                {IGF_VENUE} · {IGF_CITY}
              </span>
            </p>
            <div className="event-card-cta">
              <Link className="btn event-card-btn-igf" href="/igf">
                Choose a look
              </Link>
              <Link className="btn btn-ghost" href={`/kiosk/${IGF_PUBLIC_TOKEN}?look=IGFOriginal`}>
                Open the booth
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section id="booth" className="saas-booth" aria-label="Photobooth">
        <div className="saas-booth-stage">
          <div className="saas-booth-people" aria-hidden="true">
            <figure className="saas-booth-person saas-booth-person-a">
              <img src="/themes/dary/women/ndjamena.jpg" alt="" />
            </figure>
            <figure className="saas-booth-person saas-booth-person-b">
              <img src="/themes/dary/tibesti.jpg" alt="" />
            </figure>
            <figure className="saas-booth-person saas-booth-person-c">
              <img src="/themes/dary/group/ndjamena.jpg" alt="" />
            </figure>
            <div className="saas-booth-machine">
              <span className="saas-booth-hood" />
              <span className="saas-booth-flash" />
              <span className="saas-booth-lens" />
            </div>
          </div>
          <div className="saas-booth-copy">
            <p className="eyebrow">Le booth</p>
            <h2>Debout devant l’objectif</h2>
            <p>
              Amis, famille, solo — le flash est prêt. Gardez votre visage, changez le lieu en un
              clin d’œil.
            </p>
            <Link className="btn btn-gold" href="/dary#booth">
              Essayer la démo DARY
            </Link>
          </div>
        </div>
      </section>

      <section id="moments" className="saas-alive" aria-label="Moments festifs">
        <div className="saas-alive-head">
          <p className="eyebrow">La scène</p>
          <h2>Des moments qui bougent</h2>
          <p>N’Djamena by night, dunes, forum, XR — le booth s’anime avant même le clic.</p>
        </div>

        <div className="saas-marquee" aria-hidden="true">
          <div className="saas-marquee-track">
            {[...GALLERY, ...GALLERY].map((shot, index) => (
              <figure key={`${shot.src}-${index}`} className="saas-tile">
                <img src={shot.src} alt="" />
                <figcaption>{shot.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        <ul className="saas-spark" aria-label="Ambiance">
          <li>
            <img src="/brand/mascot-visor.jpg" alt="" />
            <div>
              <strong>Mascotte visière</strong>
              <span>L’esprit festival — sourire prêt pour le flash.</span>
            </div>
          </li>
          <li>
            <img src="/themes/nation-xr.webp" alt="" />
            <div>
              <strong>Nation XR</strong>
              <span>Place de la Nation en version immersive.</span>
            </div>
          </li>
          <li>
            <img src="/brand/dary-festival.jpg" alt="" />
            <div>
              <strong>Festival DARY</strong>
              <span>Bazin, or et tricolore sous les projecteurs.</span>
            </div>
          </li>
        </ul>
      </section>

      <section id="produit" className="saas-band">
        <div className="saas-band-copy">
          <p className="eyebrow">Le produit</p>
          <h2>Des booths. Des looks. Des crédits. Zéro friction.</h2>
          <p>
            Plateforme multi-tenant : chaque studio gère ses kiosks, ses cadres et son équipe.
            Les invités capturent sans compte — looks, cadres et souvenirs en un passage.
          </p>
          <div className="saas-band-cta">
            <Link className="btn btn-gold" href="/login">
              Ouvrir mon espace
            </Link>
            <Link className="btn btn-ghost" href="/register/guest">
              Compte souvenirs
            </Link>
          </div>
        </div>
        <ul className="saas-pillars" aria-label="Capacités">
          <li>
            <strong>01</strong>
            <span>Kiosk caméra / upload</span>
          </li>
          <li>
            <strong>02</strong>
            <span>Looks & cadres brandés</span>
          </li>
          <li>
            <strong>03</strong>
            <span>Crédits & équipes</span>
          </li>
        </ul>
      </section>

      <section id="portes" className="saas-band saas-band-alt">
        <div className="saas-band-copy">
          <p className="eyebrow">Accès</p>
          <h2>Trois portes. Une plateforme.</h2>
        </div>
        <div className="saas-doors">
          <Link className="saas-door" href="/login">
            <em>01</em>
            <strong>Super Admin</strong>
            <span>Tenants, plans, flags, looks système.</span>
          </Link>
          <Link className="saas-door" href="/login">
            <em>02</em>
            <strong>Studio</strong>
            <span>Booths, crédits, cadres, équipe.</span>
          </Link>
          <Link className="saas-door" href="/register/guest">
            <em>03</em>
            <strong>Client</strong>
            <span>Galerie souvenirs liée aux sessions.</span>
          </Link>
        </div>
        <div className="saas-band-cta">
          <Link className="btn btn-ghost" href="/dary">
            Démo invitée · événement live
          </Link>
        </div>
      </section>

      <footer className="saas-end">
        <div className="saas-end-brand">
          <BrandMark href="/" compact onDark />
        </div>
        <p>
          <Link href="/login">Connexion</Link>
          {" · "}
          <Link href="/app">Studio</Link>
          {" · "}
          <Link href="/super">Super</Link>
          {" · "}
          <Link href="/dary">DARY</Link>
          {" · "}
          <Link href="/igf">IGF 2026</Link>
        </p>
      </footer>
    </main>
  );
}
