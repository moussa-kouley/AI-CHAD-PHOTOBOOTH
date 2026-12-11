"use client";

import { FormEvent, useEffect, useState } from "react";
import { readApiJson } from "@/lib/api-json";

type Member = {
  id: string;
  role: string;
  isActive: boolean;
  user: { id: string; email: string; name: string; isActive: boolean };
};

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const data = await readApiJson<{ members?: Member[]; error?: string }>(await fetch("/api/workspace/members"));
    if (data.error) setError(data.error);
    setMembers(data.members || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/workspace/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        name: form.get("name"),
        password: form.get("password"),
        role: form.get("role") || "member",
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

  async function patch(id: string, body: Record<string, unknown>) {
    await fetch("/api/workspace/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...body }),
    });
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Remove member?")) return;
    await fetch(`/api/workspace/members?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <main className="panel-page">
      <p className="eyebrow">Team</p>
      <h1 className="panel-title">Members</h1>
      {error ? <p className="panel-error">{error}</p> : null}
      <form className="panel-form" onSubmit={invite}>
        <input className="field" name="name" placeholder="Name (new users)" />
        <input className="field" name="email" type="email" placeholder="Email" required />
        <input className="field" name="password" type="password" placeholder="Password (new users)" minLength={8} />
        <select className="field" name="role" defaultValue="member">
          <option value="member">Member</option>
          <option value="admin">Admin</option>
          <option value="owner">Owner</option>
        </select>
        <button className="btn btn-gold" type="submit">Invite</button>
      </form>
      <div className="panel-table">
        {members.map((m) => (
          <article key={m.id} className="panel-row">
            <div>
              <h2>{m.user.name}</h2>
              <p>{m.user.email} · {m.role} · {m.isActive ? "on" : "off"}</p>
            </div>
            <div className="panel-actions">
              <button className="btn btn-ghost" type="button" onClick={() => void patch(m.id, { isActive: !m.isActive })}>
                {m.isActive ? "Deactivate" : "Activate"}
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => void remove(m.id)}>Remove</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
