"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { readApiJson } from "@/lib/api-json";

export default function AccountLinkPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const shareToken = String(form.get("shareToken") || "").trim().replace(/^.*\//, "");
    const response = await fetch("/api/account/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shareToken }),
    });
    const data = await readApiJson<{ error?: string }>(response);
    setPending(false);
    if (!response.ok) {
      setError(data.error || "Could not link");
      return;
    }
    router.push("/account");
  }

  return (
    <main className="panel-page">
      <p className="eyebrow">Claim</p>
      <h1 className="panel-title">Link a souvenir</h1>
      <p className="panel-lead">Paste the share token or the last part of your /s/… link.</p>
      {error ? <p className="panel-error">{error}</p> : null}
      <form className="panel-form" onSubmit={onSubmit}>
        <input className="field" name="shareToken" placeholder="Share token" required />
        <button className="btn btn-gold" type="submit" disabled={pending}>{pending ? "…" : "Link"}</button>
      </form>
    </main>
  );
}
