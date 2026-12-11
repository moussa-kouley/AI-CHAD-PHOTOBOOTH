"use client";

import { FormEvent, useEffect, useState } from "react";
import { readApiJson } from "@/lib/api-json";

type Feature = {
  id: string;
  key: string;
  name: string;
  description: string;
  category: string;
  isActive: boolean;
};

export default function SuperFeaturesPage() {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const data = await readApiJson<{ features?: Feature[]; error?: string }>(await fetch("/api/super/features"));
    if (data.error) setError(data.error);
    setFeatures(data.features || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/super/features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: form.get("key"),
        name: form.get("name"),
        description: form.get("description"),
        category: form.get("category") || "general",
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

  async function toggle(feature: Feature) {
    await fetch("/api/super/features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...feature, isActive: !feature.isActive }),
    });
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete feature flag?")) return;
    await fetch(`/api/super/features?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <main className="panel-page">
      <p className="eyebrow">Features</p>
      <h1 className="panel-title">Global flags</h1>
      <p className="panel-lead">Kill-switch any capability platform-wide. Tenant/booth overrides still apply when active.</p>
      {error ? <p className="panel-error">{error}</p> : null}
      <form className="panel-form" onSubmit={save}>
        <input className="field" name="key" placeholder="key" required />
        <input className="field" name="name" placeholder="Name" required />
        <input className="field" name="category" placeholder="category" defaultValue="general" />
        <input className="field" name="description" placeholder="Description" />
        <button className="btn btn-gold" type="submit">Add</button>
      </form>
      <div className="panel-table">
        {features.map((f) => (
          <article key={f.id} className="panel-row">
            <div>
              <h2>{f.name}</h2>
              <p>{f.key} · {f.category} · {f.isActive ? "on" : "off"}</p>
              <p className="panel-muted">{f.description}</p>
            </div>
            <div className="panel-actions">
              <button className="btn btn-ghost" type="button" onClick={() => void toggle(f)}>
                {f.isActive ? "Deactivate" : "Activate"}
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => void remove(f.id)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
