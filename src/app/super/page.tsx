"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readApiJson } from "@/lib/api-json";

const TILES = [
  { href: "/super/tenants", key: "tenants" as const, label: "Tenants", hint: "Workspaces & crédits" },
  { href: "/super/users", key: "users" as const, label: "Users", hint: "Comptes & rôles" },
  { href: "/super/plans", key: "plans" as const, label: "Plans", hint: "Offres & quotas" },
  { href: "/super/features", key: "features" as const, label: "Features", hint: "Flags plateforme" },
];

type Stats = { tenants: number; users: number; plans: number; features: number };

export default function SuperHomePage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const data = await readApiJson<Stats & { error?: string }>(await fetch("/api/super/overview"));
        if (!alive) return;
        if (data.error) {
          setError(data.error);
          setStats({ tenants: 0, users: 0, plans: 0, features: 0 });
          return;
        }
        setStats({
          tenants: data.tenants || 0,
          users: data.users || 0,
          plans: data.plans || 0,
          features: data.features || 0,
        });
      } catch {
        if (!alive) return;
        setError("Impossible de charger le tableau de bord");
        setStats({ tenants: 0, users: 0, plans: 0, features: 0 });
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main className="panel-page">
      <header className="panel-hero">
        <p className="eyebrow">Super Admin</p>
        <h1 className="panel-title">Command deck.</h1>
        <p className="panel-lead">
          Tenants, comptes, plans, flags — tout le cockpit plateforme. Les kiosks invités restent dehors.
        </p>
      </header>

      {error ? <p className="panel-error">{error}</p> : null}

      <div className="panel-stat-grid">
        {TILES.map((tile) => (
          <Link key={tile.href} className="panel-stat" href={tile.href}>
            <strong className={stats ? undefined : "panel-stat-skel"}>
              {stats ? stats[tile.key] : "–"}
            </strong>
            <span>{tile.label}</span>
            <em>{tile.hint}</em>
          </Link>
        ))}
      </div>

      <section className="panel-next">
        <h2>Raccourcis</h2>
        <div className="panel-actions">
          <Link className="btn btn-gold" href="/super/tenants">
            Nouveau tenant
          </Link>
          <Link className="btn btn-ghost" href="/super/users">
            Gérer les users
          </Link>
          <Link className="btn btn-ghost" href="/super/prompts">
            Looks système
          </Link>
          <Link className="btn btn-ghost" href="/app">
            Espace studio
          </Link>
        </div>
      </section>
    </main>
  );
}
