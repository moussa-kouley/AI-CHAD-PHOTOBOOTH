"use client";

import { useEffect, useState } from "react";
import { readApiJson } from "@/lib/api-json";
import { studio } from "@/lib/studio-copy";

type LedgerRow = { id: string; delta: number; reason: string; createdAt: string };

export default function CreditsPage() {
  const [credits, setCredits] = useState(0);
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  const [note, setNote] = useState("");

  async function load() {
    const [boothData, ledgerData] = await Promise.all([
      readApiJson<{ credits?: number }>(await fetch("/api/booths")),
      readApiJson<{ credits?: number; ledger?: LedgerRow[] }>(await fetch("/api/workspace/ledger")),
    ]);
    if (typeof boothData.credits === "number") setCredits(boothData.credits);
    if (typeof ledgerData.credits === "number") setCredits(ledgerData.credits);
    setLedger(ledgerData.ledger || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function addPack() {
    const response = await fetch("/api/workspace/credits", { method: "POST" });
    const data = await readApiJson<{ credits?: number; error?: string }>(response);
    if (!response.ok) {
      setNote(data.error || studio.portraits.addFail);
      return;
    }
    setCredits(data.credits || 0);
    setNote(studio.portraits.added);
    await load();
  }

  return (
    <main className="max-w-xl">
      <p className="eyebrow">{studio.portraits.eyebrow}</p>
      <h1 className="mt-3 text-5xl leading-[0.94] md:text-6xl">{studio.portraits.title}</h1>
      <p className="mt-5 max-w-md text-[#9c9588]">{studio.portraits.lead}</p>
      <p className="mt-14 font-display text-[7rem] leading-none text-[#e8d3a0]">{credits}</p>
      <p className="mt-2 text-[0.68rem] uppercase tracking-[0.28em] text-[#9c9588]">{studio.portraits.recorded}</p>
      <button className="btn btn-gold mt-10" type="button" onClick={() => void addPack()}>{studio.portraits.addPack}</button>
      {note ? <p className="mt-5 text-sm text-[#c8a25a]">{note}</p> : null}
      <div className="panel-table mt-10">
        {ledger.map((row) => (
          <article key={row.id} className="panel-row">
            <div>
              <h2>{row.delta > 0 ? `+${row.delta}` : row.delta}</h2>
              <p>{row.reason} · {new Date(row.createdAt).toLocaleString()}</p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
