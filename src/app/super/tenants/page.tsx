"use client";

import { FormEvent, useEffect, useState } from "react";
import { readApiJson } from "@/lib/api-json";

type Tenant = {
  id: string;
  name: string;
  plan: string;
  credits: number;
  isActive: boolean;
  _count?: { booths: number; memberships: number };
};

export default function SuperTenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const data = await readApiJson<{ tenants?: Tenant[]; error?: string }>(await fetch("/api/super/tenants"));
    if (data.error) setError(data.error);
    setTenants(data.tenants || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function createTenant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/super/tenants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        planKey: form.get("planKey") || "free",
        ownerEmail: String(form.get("ownerEmail") || "") || undefined,
      }),
    });
    const data = await readApiJson<{ error?: string }>(response);
    if (!response.ok) {
      setError(data.error || "Failed");
      return;
    }
    event.currentTarget.reset();
    await load();
  }

  async function toggle(id: string, isActive: boolean) {
    await fetch("/api/super/tenants", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }),
    });
    await load();
  }

  async function grant(id: string) {
    await fetch("/api/super/tenants", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, creditsDelta: 50 }),
    });
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete tenant and all booths?")) return;
    await fetch(`/api/super/tenants?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <main className="panel-page">
      <p className="eyebrow">Tenants</p>
      <h1 className="panel-title">Workspaces</h1>
      {error ? <p className="panel-error">{error}</p> : null}
      <form className="panel-form" onSubmit={createTenant}>
        <input className="field" name="name" placeholder="Workspace name" required />
        <select className="field" name="planKey" defaultValue="free">
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="enterprise">Enterprise</option>
        </select>
        <input className="field" name="ownerEmail" placeholder="Owner email (optional)" />
        <button className="btn btn-gold" type="submit">Create</button>
      </form>
      <div className="panel-table">
        {tenants.map((t) => (
          <article key={t.id} className="panel-row">
            <div>
              <h2>{t.name}</h2>
              <p>{t.plan} · {t.credits} credits · {t._count?.booths || 0} booths · {t.isActive ? "active" : "off"}</p>
            </div>
            <div className="panel-actions">
              <button className="btn btn-ghost" type="button" onClick={() => void toggle(t.id, t.isActive)}>
                {t.isActive ? "Deactivate" : "Activate"}
              </button>
              <button className="btn btn-quiet" type="button" onClick={() => void grant(t.id)}>+50 credits</button>
              <button className="btn btn-ghost" type="button" onClick={() => void remove(t.id)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
