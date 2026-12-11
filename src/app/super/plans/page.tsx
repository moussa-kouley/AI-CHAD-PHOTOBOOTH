"use client";

import { FormEvent, useEffect, useState } from "react";
import { readApiJson } from "@/lib/api-json";

type Feature = { id: string; key: string; name: string };
type Plan = {
  id: string;
  key: string;
  name: string;
  description: string;
  creditsGrant: number;
  isActive: boolean;
  features: Array<{ enabled: boolean; feature: Feature }>;
};

export default function SuperPlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [catalog, setCatalog] = useState<Feature[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const [plansData, featuresData] = await Promise.all([
      readApiJson<{ plans?: Plan[]; error?: string }>(await fetch("/api/super/plans")),
      readApiJson<{ features?: Feature[] }>(await fetch("/api/super/features")),
    ]);
    if (plansData.error) setError(plansData.error);
    setPlans(plansData.plans || []);
    setCatalog(featuresData.features || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/super/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: form.get("key"),
        name: form.get("name"),
        description: form.get("description"),
        creditsGrant: Number(form.get("creditsGrant") || 40),
        featureKeys: selected,
      }),
    });
    const data = await readApiJson<{ error?: string }>(response);
    if (!response.ok) {
      setError(data.error || "Failed");
      return;
    }
    event.currentTarget.reset();
    setSelected([]);
    await load();
  }

  async function togglePlan(plan: Plan) {
    await fetch("/api/super/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: plan.id,
        key: plan.key,
        name: plan.name,
        description: plan.description,
        creditsGrant: plan.creditsGrant,
        isActive: !plan.isActive,
        featureKeys: plan.features.filter((f) => f.enabled).map((f) => f.feature.key),
      }),
    });
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete plan?")) return;
    await fetch(`/api/super/plans?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <main className="panel-page">
      <p className="eyebrow">Plans</p>
      <h1 className="panel-title">Entitlements</h1>
      {error ? <p className="panel-error">{error}</p> : null}
      <form className="panel-form panel-form-stack" onSubmit={save}>
        <div className="panel-form">
          <input className="field" name="key" placeholder="key (pro)" required />
          <input className="field" name="name" placeholder="Name" required />
          <input className="field" name="creditsGrant" type="number" placeholder="Credits" defaultValue={40} />
        </div>
        <input className="field" name="description" placeholder="Description" />
        <div className="panel-flag-grid">
          {catalog.map((f) => (
            <label key={f.key} className="panel-check">
              <input
                type="checkbox"
                checked={selected.includes(f.key)}
                onChange={(e) =>
                  setSelected((prev) => (e.target.checked ? [...prev, f.key] : prev.filter((k) => k !== f.key)))
                }
              />
              {f.name}
            </label>
          ))}
        </div>
        <button className="btn btn-gold" type="submit">Save plan</button>
      </form>
      <div className="panel-table">
        {plans.map((p) => (
          <article key={p.id} className="panel-row">
            <div>
              <h2>{p.name} <span className="panel-muted">({p.key})</span></h2>
              <p>{p.creditsGrant} credits · {p.features.length} features · {p.isActive ? "active" : "off"}</p>
              <p className="panel-muted">{p.features.map((f) => f.feature.key).join(", ")}</p>
            </div>
            <div className="panel-actions">
              <button className="btn btn-ghost" type="button" onClick={() => void togglePlan(p)}>
                {p.isActive ? "Deactivate" : "Activate"}
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => void remove(p.id)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
