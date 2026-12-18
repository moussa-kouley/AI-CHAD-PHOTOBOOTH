import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import {
  IGF_CITY,
  IGF_DATES,
  IGF_LOGOS,
  IGF_PUBLIC_TOKEN,
  IGF_TEMPLATES,
  IGF_THEME,
  IGF_THEME_TAIL,
  IGF_TITLE,
  IGF_VENUE,
} from "@/lib/igf-agenda";

export const metadata: Metadata = {
  title: "IGF 2026 Nairobi · Photobooth",
  description: `${IGF_TITLE} — ${IGF_DATES}, ${IGF_VENUE}, ${IGF_CITY}.`,
};

function lookHref(look: string) {
  return `/kiosk/${IGF_PUBLIC_TOKEN}?look=${encodeURIComponent(look)}`;
}

export default function IgfGuestPage() {
  const [original, ...cultures] = IGF_TEMPLATES;

  return (
    <main className="igf-home">
      <span className="igf-home-stripe" aria-hidden="true" />
      <header className="igf-home-bar">
        <BrandMark href="/" />
        <nav aria-label="IGF">
          <a href="#looks">Looks</a>
          <Link href={`/kiosk/${IGF_PUBLIC_TOKEN}`}>Booth</Link>
          <Link href="/">Home</Link>
        </nav>
      </header>

      <section className="igf-home-hero">
        <div className="igf-home-logos" aria-label="Partners">
          <img src={IGF_LOGOS.un} alt="Internet Governance Forum" className="igf-logo-un" />
          <img src={IGF_LOGOS.event} alt="IGF 2026 Kenya" className="igf-logo-event" />
          <img src={IGF_LOGOS.yigf} alt="Chad Youth Internet Governance Forum" className="igf-logo-yigf" />
        </div>
        <div className="igf-home-grid">
          <div className="igf-home-copy">
            <p className="igf-kicker">Photobooth · IGF 2026</p>
            <h1>{IGF_TITLE}</h1>
            <p className="igf-theme">
              {IGF_THEME}
              <span> — {IGF_THEME_TAIL}</span>
            </p>
            <p className="igf-meta">
              <b>{IGF_DATES}</b>
              <span>
                {IGF_VENUE} · {IGF_CITY}
              </span>
            </p>
            <div className="igf-cta">
              <Link className="igf-btn igf-btn-primary" href={lookHref(original.look)}>
                Keep my exact photo
              </Link>
              <a className="igf-btn igf-btn-ghost" href="#looks">
                Try a culture look
              </a>
            </div>
            <p className="igf-note">
              No account needed. Default mode keeps your photo exactly — same face, pose and background — with
              light quality enhancement and the official IGF 2026 frame.
            </p>
          </div>
          <figure className="igf-home-sample">
            <img src="/themes/igf/preview.png" alt="Sample IGF 2026 souvenir print" />
            <figcaption>Sample souvenir · 10×15 print + QR to your photo</figcaption>
          </figure>
        </div>
      </section>

      <section id="looks" className="igf-looks" aria-label="Looks">
        <div className="igf-looks-head">
          <p className="igf-kicker">Choose</p>
          <h2>Your IGF 2026 souvenir</h2>
          <p>One look per photo. Culture looks change clothes and background only — your face stays yours.</p>
        </div>
        <div className="igf-looks-grid">
          <Link className="igf-look igf-look-primary" href={lookHref(original.look)}>
            <img src="/themes/igf/preview.png" alt="" style={{ objectPosition: "center top" }} />
            <span className="igf-look-body">
              <em>Default · no AI</em>
              <strong>{original.title}</strong>
              <span>{original.blurb}</span>
            </span>
          </Link>
          {cultures.map((item) => (
            <Link key={item.slug} className="igf-look" href={lookHref(item.look)}>
              <img src={item.cover} alt="" style={{ objectPosition: item.portrait }} />
              <span className="igf-look-body">
                <em>{item.topic}</em>
                <strong>{item.title}</strong>
                <span>{item.blurb}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="igf-home-foot">
        <p>
          {IGF_DATES} · {IGF_VENUE}, {IGF_CITY}
        </p>
        <p>
          <Link href="/">Abbaly PhotoBooth</Link>
          {" · "}
          <Link href="/dary">Festival DARY</Link>
        </p>
      </footer>
      <span className="igf-home-stripe" aria-hidden="true" />
    </main>
  );
}
