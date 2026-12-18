import {
  IGF_CITY,
  IGF_DATES,
  IGF_LOGOS,
  IGF_THEME,
  IGF_THEME_TAIL,
  IGF_TITLE,
  IGF_VENUE,
} from "@/lib/igf-agenda";
import {
  igfDividerCss,
  igfEventLogoCss,
  igfFooterCss,
  igfHoleCss,
  igfUnLogoCss,
  igfYigfLogoCss,
} from "@/lib/igf-poster-box";

type Props = {
  photo: string;
  alt?: string;
  className?: string;
  position?: string;
};

/** CSS mirror of the printed IGF 2026 souvenir (composeIgfPoster). */
export function IgfFrame({ photo, alt = "", className = "", position = "center 30%" }: Props) {
  const hole = igfHoleCss();
  return (
    <figure className={`igf-frame ${className}`.trim()}>
      <span className="igf-frame-stripe igf-frame-stripe-top" aria-hidden="true" />
      <span className="igf-frame-stripe igf-frame-stripe-bottom" aria-hidden="true" />
      <img className="igf-frame-logo" src={IGF_LOGOS.un} alt="Internet Governance Forum" style={igfUnLogoCss()} draggable={false} />
      <img className="igf-frame-logo" src={IGF_LOGOS.event} alt="IGF 2026 Kenya" style={igfEventLogoCss()} draggable={false} />
      <img className="igf-frame-logo" src={IGF_LOGOS.yigf} alt="Chad Youth Internet Governance Forum" style={igfYigfLogoCss()} draggable={false} />
      {igfDividerCss().map((style, index) => (
        <span key={index} className="igf-frame-rule" style={style} aria-hidden="true" />
      ))}
      <span className="igf-frame-matte" style={hole} aria-hidden="true" />
      <img className="igf-frame-guest" src={photo} alt={alt} draggable={false} style={{ ...hole, objectPosition: position }} />
      <div className="igf-frame-foot" style={igfFooterCss()}>
        <strong>{IGF_TITLE}</strong>
        <span className="igf-frame-theme">{IGF_THEME}</span>
        <span className="igf-frame-tail">— {IGF_THEME_TAIL}</span>
        <b>{IGF_DATES}</b>
        <span className="igf-frame-venue">
          {IGF_VENUE} · {IGF_CITY}
        </span>
      </div>
    </figure>
  );
}
