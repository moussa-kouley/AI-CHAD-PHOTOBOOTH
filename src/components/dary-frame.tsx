import { DARY_DATES_SHORT } from "@/lib/dary-agenda";
import {
  DARY_FACE_POSITION,
  DARY_LOGO_DRAFT_CAPTION,
  DARY_LOGO_DRAFT_LABEL,
  daryLogoCss,
  daryPhotoHoleCss,
} from "@/lib/dary-poster-box";

type Props = {
  photo: string;
  alt?: string;
  className?: string;
  position?: string;
  title?: string;
};

export function DaryFrame({
  photo,
  alt = "",
  className = "",
  position = DARY_FACE_POSITION,
  title,
}: Props) {
  const hole = daryPhotoHoleCss();

  return (
    <figure className={`dary-frame ${className}`.trim()}>
      <div className="dary-frame-sheet" aria-hidden="true" />
      <div className="dary-frame-matte" aria-hidden="true" style={hole} />
      <img
        className="dary-frame-guest"
        src={photo}
        alt={alt}
        draggable={false}
        style={{ ...hole, objectPosition: position }}
      />
      <div className="dary-frame-brand" style={daryLogoCss()} aria-hidden="true">
        <img
          className="dary-frame-brand-art"
          src="/brand/dary-festival.jpg"
          alt=""
          draggable={false}
        />
        <span className="dary-frame-brand-draft">{DARY_LOGO_DRAFT_LABEL}</span>
        <span className="dary-frame-brand-note">{DARY_LOGO_DRAFT_CAPTION}</span>
      </div>
      <p className="dary-frame-meta">
        {title ? <span>{title}</span> : null}
        <b>{DARY_DATES_SHORT}</b>
        <i>Notre Pays, nos merveilles</i>
      </p>
    </figure>
  );
}
