"use client";

import { FormEvent, useEffect, useState } from "react";
import { readApiJson } from "@/lib/api-json";

type Frame = { id: string; name: string; scope: string; imagePath: string; isActive: boolean };

export default function FramesPage() {
  const [frames, setFrames] = useState<Frame[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const data = await readApiJson<{ frames?: Frame[]; error?: string }>(await fetch("/api/workspace/frames"));
    if (data.error) setError(data.error);
    setFrames(data.frames || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const response = await fetch("/api/workspace/frames", { method: "POST", body: new FormData(form) });
    const data = await readApiJson<{ error?: string }>(response);
    if (!response.ok) {
      setError(data.error || "Failed — check frames_create feature");
      return;
    }
    form.reset();
    await load();
  }

  async function toggle(frame: Frame) {
    if (frame.scope !== "custom") return;
    await fetch("/api/workspace/frames", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: frame.id, isActive: !frame.isActive }),
    });
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete frame?")) return;
    await fetch(`/api/workspace/frames?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <main className="panel-page">
      <p className="eyebrow">Frames</p>
      <h1 className="panel-title">Brand frames</h1>
      {error ? <p className="panel-error">{error}</p> : null}
      <form className="panel-form" onSubmit={save}>
        <input className="field" name="name" placeholder="Frame name" required />
        <input className="field" name="file" type="file" accept="image/*" required />
        <button className="btn btn-gold" type="submit">Upload</button>
      </form>
      <div className="panel-table">
        {frames.map((f) => (
          <article key={f.id} className="panel-row">
            <div>
              <h2>{f.name}</h2>
              <p>{f.scope} · {f.isActive ? "on" : "off"}</p>
            </div>
            <div className="panel-actions">
              {f.scope === "custom" ? (
                <>
                  <button className="btn btn-ghost" type="button" onClick={() => void toggle(f)}>
                    {f.isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={() => void remove(f.id)}>Delete</button>
                </>
              ) : (
                <span className="panel-muted">System</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
