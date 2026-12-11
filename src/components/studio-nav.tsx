"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { LogoutButton } from "@/components/logout-button";
import { fetchMe } from "@/lib/me-client";
import { studio } from "@/lib/studio-copy";

const LINKS = [
  { href: "/app", label: studio.nav.floor, match: (path: string) => path === "/app" || path.startsWith("/app/booths") },
  { href: "/app/generations", label: studio.nav.archive, match: (path: string) => path.startsWith("/app/generations") },
  { href: "/app/credits", label: studio.nav.portraits, match: (path: string) => path.startsWith("/app/credits") },
  { href: "/app/members", label: "Team", match: (path: string) => path.startsWith("/app/members") },
  { href: "/app/frames", label: "Frames", match: (path: string) => path.startsWith("/app/frames") },
  { href: "/app/features", label: "Features", match: (path: string) => path.startsWith("/app/features") },
];

export function StudioNav() {
  const path = usePathname();
  const [isSuper, setIsSuper] = useState(false);

  useEffect(() => {
    const control = new AbortController();
    void fetchMe(control.signal)
      .then((data) => setIsSuper(data.user?.platformRole === "platform"))
      .catch(() => undefined);
    return () => control.abort();
  }, []);

  return (
    <>
      <header className="studio-nav no-print">
        <BrandMark href="/app" compact className="studio-mark" />
        <nav>
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              data-on={link.match(path) ? "true" : undefined}
            >
              {link.label}
            </Link>
          ))}
          {isSuper ? (
            <Link href="/super" data-on={path.startsWith("/super") ? "true" : undefined}>
              Platform
            </Link>
          ) : null}
          <Link href="/" className="studio-nav-site">
            Site
          </Link>
        </nav>
        <LogoutButton />
      </header>
      <div className="studio-rule no-print" />
    </>
  );
}
