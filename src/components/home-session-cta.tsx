"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchMe } from "@/lib/me-client";

type MeView = {
  name?: string;
  platformRole?: string;
  accountKind?: string;
  workspaceId?: string;
};

export function HomeSessionCta() {
  const [me, setMe] = useState<MeView | null>(null);

  useEffect(() => {
    const control = new AbortController();
    void fetchMe(control.signal)
      .then((data) => {
        if (!data.user) {
          setMe(null);
          return;
        }
        setMe({
          name: data.user.name,
          platformRole: data.user.platformRole,
          accountKind: data.accountKind,
          workspaceId: data.workspace?.id,
        });
      })
      .catch(() => undefined);
    return () => control.abort();
  }, []);

  if (!me) return null;

  const href =
    me.platformRole === "platform"
      ? "/super"
      : me.accountKind === "customer" && !me.workspaceId
        ? "/account"
        : "/app";
  const label =
    me.platformRole === "platform"
      ? "Ouvrir Super Admin"
      : me.accountKind === "customer" && !me.workspaceId
        ? "Mes souvenirs"
        : "Ouvrir mon studio";

  return (
    <div className="saas-session">
      <p>Connecté{me.name ? ` · ${me.name}` : ""}.</p>
      <Link className="btn btn-gold" href={href}>
        {label}
      </Link>
    </div>
  );
}
