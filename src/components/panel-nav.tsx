"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { LogoutButton } from "@/components/logout-button";

type LinkItem = { href: string; label: string; exact?: boolean };

export function PanelNav({
  homeHref,
  title,
  links,
}: {
  homeHref: string;
  title: string;
  links: LinkItem[];
}) {
  const path = usePathname();
  return (
    <header className="panel-chrome no-print">
      <div className="panel-chrome-inner">
        <BrandMark href={homeHref} compact className="panel-brand" />
        <nav className="panel-chrome-nav" aria-label={title}>
          {links.map((link) => {
            const on = link.exact
              ? path === link.href
              : path === link.href || path.startsWith(`${link.href}/`);
            return (
              <Link key={link.href} href={link.href} data-on={on ? "true" : undefined}>
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="panel-chrome-tools">
          <span className="panel-nav-title">{title}</span>
          <Link className="panel-chrome-link" href="/">
            Site
          </Link>
          <Link className="panel-chrome-link" href="/app">
            Studio
          </Link>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
