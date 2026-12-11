"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readApiJson } from "@/lib/api-json";

type SessionRow = {
  id: string;
  sharePath: string;
  booth: string;
  createdAt: string;
  generations: Array<{ id: string; title: string; image: string | null; status: string }>;
};

export default function AccountPage() {
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const data = await readApiJson<{ sessions?: SessionRow[]; error?: string }>(await fetch("/api/account/sessions"));
    if (data.error) setError(data.error);
    setSessions(data.sessions || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function unlink(id: string) {
    await fetch(`/api/account/sessions?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <main className="panel-page">
      <p className="eyebrow">Customer</p>
      <h1 className="panel-title">Your gallery</h1>
      <p className="panel-lead">Sessions linked to your account. Claim a share code anytime.</p>
      {error ? <p className="panel-error">{error}</p> : null}
      <div className="panel-table">
        {sessions.length === 0 ? (
          <article className="panel-row">
            <div>
              <h2>No souvenirs yet</h2>
              <p>
                <Link href="/account/link">Link a share token</Link> or create an account after your booth visit.
              </p>
            </div>
          </article>
        ) : (
          sessions.map((s) => (
            <article key={s.id} className="panel-row">
              <div>
                <h2>{s.booth}</h2>
                <p>{new Date(s.createdAt).toLocaleString()}</p>
                <div className="panel-thumb-row">
                  {s.generations.map((g) =>
                    g.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={g.id} src={g.image} alt={g.title} className="panel-thumb" />
                    ) : (
                      <span key={g.id} className="panel-muted">{g.status}</span>
                    ),
                  )}
                </div>
              </div>
              <div className="panel-actions">
                <Link className="btn btn-gold" href={s.sharePath}>Open</Link>
                <button className="btn btn-ghost" type="button" onClick={() => void unlink(s.id)}>Unlink</button>
              </div>
            </article>
          ))
        )}
      </div>
    </main>
  );
}
