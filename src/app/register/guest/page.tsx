"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { AuthFrame } from "@/components/auth-frame";
import { readApiJson } from "@/lib/api-json";

export default function CustomerRegisterPage() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/account/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    const data = await readApiJson<{ error?: string; redirectTo?: string }>(response);
    if (!response.ok) {
      setError(data.error || "Registration failed");
      setPending(false);
      return;
    }
        window.location.assign(data.redirectTo || "/account");
  }

  return (
    <AuthFrame
      eyebrow="Compte client"
      title="Vos souvenirs. Votre coffre."
      lead="Retrouvez vos photos et liez vos liens de partage — sans accès admin studio."
      footer={
        <>
          Déjà un compte ? <Link href="/login">Connexion</Link>
          {" · "}
          <Link href="/">Accueil</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="auth-form">
        <label className="field-wrap">
          <span>Nom</span>
          <input className="field" name="name" required minLength={2} />
        </label>
        <label className="field-wrap">
          <span>Email</span>
          <input className="field" name="email" type="email" required />
        </label>
        <label className="field-wrap">
          <span>Mot de passe</span>
          <input className="field" name="password" type="password" required minLength={8} />
        </label>
        {error ? <p className="auth-error" role="alert">{error}</p> : null}
        <button className="btn btn-gold" type="submit" disabled={pending}>
          {pending ? "…" : "Créer"}
        </button>
      </form>
    </AuthFrame>
  );
}
