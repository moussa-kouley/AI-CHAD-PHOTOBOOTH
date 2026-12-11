"use client";

import { useEffect, useState } from "react";
import { readApiJson } from "@/lib/api-json";

type Catalog = { id: string; key: string; name: string; description: string; category: string };
type Booth = { id: string; name: string; captureMode: string };

export default function FeaturesPage() {
  const [features, setFeatures] = useState<Record<string, boolean>>({});
  const [catalog, setCatalog] = useState<Catalog[]>([]);
  const [booths, setBooths] = useState<Booth[]>([]);
  const [boothId, setBoothId] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const [feat, boothData] = await Promise.all([
      readApiJson<{ features?: Record<string, boolean>; catalog?: Catalog[]; error?: string }>(
        await fetch("/api/workspace/features"),
      ),
      readApiJson<{ booths?: Booth[] }>(await fetch("/api/booths")),
    ]);
    if (feat.error) setError(feat.error);
    setFeatures(feat.features || {});
    setCatalog(feat.catalog || []);
    setBooths(boothData.booths || []);
    if (!boothId && boothData.booths?.[0]) setBoothId(boothData.booths[0].id);
  }

  useEffect(() => {
    void load();
  }, []);

  async function setFeature(featureKey: string, enabled: boolean | null) {
    const response = await fetch("/api/workspace/features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featureKey, enabled, boothId: boothId || undefined }),
    });
    const data = await readApiJson<{ features?: Record<string, boolean>; error?: string }>(response);
    if (!response.ok) {
      setError(data.error || "Failed");
      return;
    }
    if (data.features) setFeatures(data.features);
    else await load();
  }

  async function setCaptureMode(mode: string) {
    if (!boothId) return;
    const response = await fetch("/api/workspace/features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featureKey: "camera", enabled: null, boothId, captureMode: mode }),
    });
    const data = await readApiJson<{ error?: string }>(response);
    if (!response.ok) setError(data.error || "Failed");
    await load();
  }

  const selectedBooth = booths.find((b) => b.id === boothId);

  return (
    <main className="panel-page">
      <p className="eyebrow">Controls</p>
      <h1 className="panel-title">Features</h1>
      <p className="panel-lead">Activate or deactivate camera, upload, frames, prompts, video and more for this workspace or a booth.</p>
      {error ? <p className="panel-error">{error}</p> : null}

      <label className="field-wrap">
        <span>Booth scope (optional)</span>
        <select className="field" value={boothId} onChange={(e) => setBoothId(e.target.value)}>
          <option value="">Workspace defaults</option>
          {booths.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </label>

      {selectedBooth ? (
        <div className="panel-actions mt-4">
          <button className="btn btn-ghost" type="button" data-on={selectedBooth.captureMode === "camera_upload"} onClick={() => void setCaptureMode("camera_upload")}>
            Camera + Upload
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => void setCaptureMode("camera_only")}>
            Camera only
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => void setCaptureMode("upload_only")}>
            Upload only
          </button>
        </div>
      ) : null}

      <div className="panel-table mt-8">
        {catalog.map((f) => (
          <article key={f.key} className="panel-row">
            <div>
              <h2>{f.name}</h2>
              <p>{f.key} · {f.category} · effective: {features[f.key] ? "ON" : "OFF"}</p>
              <p className="panel-muted">{f.description}</p>
            </div>
            <div className="panel-actions">
              <button className="btn btn-gold" type="button" onClick={() => void setFeature(f.key, true)}>On</button>
              <button className="btn btn-ghost" type="button" onClick={() => void setFeature(f.key, false)}>Off</button>
              <button className="btn btn-quiet" type="button" onClick={() => void setFeature(f.key, null)}>Inherit</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
