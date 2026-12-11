import Link from "next/link";
import { BRAND } from "@/lib/brand";

type BrandMarkProps = {
  href?: string;
  compact?: boolean;
  className?: string;
  /** Logo artwork already says Abbaly — PhotoBooth sits under it. */
  withProduct?: boolean;
  /** Use lifted logo for dark surfaces. */
  onDark?: boolean;
};

export function BrandMark({
  href,
  compact = false,
  className = "",
  withProduct = true,
  onDark = false,
}: BrandMarkProps) {
  const src = `${onDark ? BRAND.crestDark : BRAND.crest}?v=4`;
  const inner = (
    <>
      <img
        src={src}
        alt={withProduct ? "" : BRAND.name}
        className="brand-logo"
        height={compact ? 26 : 32}
      />
      {withProduct ? <span className="brand-product-only">{BRAND.product}</span> : null}
    </>
  );

  const classes = [
    "brand-mark",
    "brand-mark-stack",
    compact ? "brand-mark-compact" : "",
    onDark ? "brand-mark-on-dark" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <Link href={href} className={classes} aria-label={BRAND.name}>
        {inner}
      </Link>
    );
  }
  return (
    <p className={classes} aria-label={BRAND.name}>
      {inner}
    </p>
  );
}
