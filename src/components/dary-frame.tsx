import { DARY_DATES_SHORT } from "@/lib/dary-agenda";
import { DARY_FACE_POSITION, daryLogoCss, daryPhotoHoleCss } from "@/lib/dary-poster-box";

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
      <img
        className="dary-frame-brand-art"
        src="/brand/dary-festival.jpg"
        alt=""
        aria-hidden="true"
        draggable={false}
        style={daryLogoCss()}
      />
      <p className="dary-frame-meta">
        {title ? <span>{title}</span> : null}
        <b>{DARY_DATES_SHORT}</b>
        <i>Notre Pays, nos merveilles</i>
      </p>
    </figure>
  );
}
