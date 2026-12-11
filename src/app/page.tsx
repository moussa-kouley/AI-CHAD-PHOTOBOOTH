import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { HomeSessionCta } from "@/components/home-session-cta";
import { BRAND } from "@/lib/brand";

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
    <main className="saas-home">
      <header className="saas-bar">
        <BrandMark href="/" />
        <div className="saas-bar-end">
          <nav aria-label="Principal">
            <a href="#produit">Produit</a>
            <a href="#portes">Accès</a>
            <Link href="/register/guest">Clients</Link>
          </nav>
          <Link className="btn btn-gold saas-login" href="/login">
            Connexion
          </Link>
        </div>
      </header>

      <section className="saas-hero" aria-label={BRAND.name}>
        <div className="saas-hero-stage" aria-hidden="true">
          <span className="saas-hero-orb saas-hero-orb-a" />
          <span className="saas-hero-orb saas-hero-orb-b" />
          <span className="saas-hero-grid" />
        </div>
        <div className="saas-hero-copy">
          <p className="saas-hero-kicker">Photobooth IA · built for events</p>
          <h1 className="saas-hero-brand">
            <img src={`${BRAND.crest}?v=3`} alt={BRAND.short} className="saas-hero-logo" />
            <span className="saas-hero-product">{BRAND.product}</span>
          </h1>
          <p className="saas-hero-line">{BRAND.description}</p>
          <div className="saas-hero-cta">
            <Link className="btn btn-gold" href="/login">
              Entrer
            </Link>
            <Link className="btn btn-ghost" href="#produit">
              Comment ça marche
            </Link>
          </div>
          <HomeSessionCta />
        </div>
      </section>

      <section id="produit" className="saas-band">
        <div className="saas-band-copy">
          <p className="eyebrow">Le produit</p>
          <h2>Des booths. Des looks. Des crédits. Zéro friction.</h2>
          <p>
            Abbaly PhotoBooth est une plateforme multi-tenant : chaque studio gère ses kiosks,
            ses cadres et son équipe. Le super admin pilote plans et features. Les invités capturent
            sans compte.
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
        <BrandMark href="/" compact />
        <p>
          <Link href="/login">Connexion</Link>
          {" · "}
          <Link href="/app">Studio</Link>
          {" · "}
          <Link href="/super">Super</Link>
          {" · "}
          <Link href="/dary">Live</Link>
        </p>
      </footer>
    </main>
  );
}
