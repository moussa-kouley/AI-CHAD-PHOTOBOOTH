"use client";

import { FormEvent, useEffect, useState } from "react";
import { readApiJson } from "@/lib/api-json";

type Prompt = {
  id: string;
  category: string;
  title: string;
  body: string;
  isActive: boolean;
};

export default function SuperPromptsPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const data = await readApiJson<{ prompts?: Prompt[]; error?: string }>(await fetch("/api/super/prompts"));
    if (data.error) setError(data.error);
    setPrompts(data.prompts || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/super/prompts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: form.get("category"),
        title: form.get("title"),
        body: form.get("body"),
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

  async function toggle(p: Prompt) {
    await fetch("/api/super/prompts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...p, isActive: !p.isActive }),
    });
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete system prompt?")) return;
    await fetch(`/api/super/prompts?id=${id}`, { method: "DELETE" });
    await load();
  }

  function categoryLabel(category: string) {
    if (category === "Dary") return "Regions";
    if (category === "DaryKids") return "Kids";
    if (category === "DaryFrame") return "Event frame";
    return category;
  }

  return (
    <main className="panel-page">
      <p className="eyebrow">Catalogue plateforme</p>
      <h1 className="panel-title">Looks système</h1>
      <p className="panel-lead">Prompts partagés par tous les tenants. Les looks régionaux sont du contenu produit — pas le branding de l’admin.</p>
      {error ? <p className="panel-error">{error}</p> : null}
      <form className="panel-form-stack" onSubmit={save}>
        <div className="panel-form">
          <input className="field" name="category" placeholder="Category" required />
          <input className="field" name="title" placeholder="Title" required />
        </div>
        <textarea className="field" name="body" rows={4} placeholder="Prompt body" required />
        <button className="btn btn-gold" type="submit">Add prompt</button>
      </form>
      <div className="panel-table">
        {prompts.map((p) => (
          <article key={p.id} className="panel-row">
            <div>
              <h2>{p.title}</h2>
              <p>{categoryLabel(p.category)} · {p.isActive ? "on" : "off"}</p>
              <p className="panel-muted">{p.body.slice(0, 160)}…</p>
            </div>
            <div className="panel-actions">
              <button className="btn btn-ghost" type="button" onClick={() => void toggle(p)}>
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
