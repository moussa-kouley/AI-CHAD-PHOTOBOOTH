"use client";

import { FormEvent, useEffect, useState } from "react";
import { readApiJson } from "@/lib/api-json";

type UserRow = {
  id: string;
  email: string;
  name: string;
  platformRole: string;
  isActive: boolean;
  isCustomer: boolean;
};

export default function SuperUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const data = await readApiJson<{ users?: UserRow[]; error?: string }>(await fetch("/api/super/users"));
    if (data.error) setError(data.error);
    setUsers(data.users || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/super/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        platformRole: form.get("platformRole") || "none",
        isCustomer: form.get("isCustomer") === "on",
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
    await fetch("/api/super/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...body }),
    });
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete user?")) return;
    await fetch(`/api/super/users?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <main className="panel-page">
      <p className="eyebrow">Users</p>
      <h1 className="panel-title">Accounts</h1>
      {error ? <p className="panel-error">{error}</p> : null}
      <form className="panel-form" onSubmit={createUser}>
        <input className="field" name="name" placeholder="Name" required />
        <input className="field" name="email" type="email" placeholder="Email" required />
        <input className="field" name="password" type="password" placeholder="Password" required minLength={8} />
        <select className="field" name="platformRole" defaultValue="none">
          <option value="none">Staff / customer</option>
          <option value="platform">Super admin</option>
        </select>
        <label className="panel-check"><input type="checkbox" name="isCustomer" /> Customer portal</label>
        <button className="btn btn-gold" type="submit">Create</button>
      </form>
      <div className="panel-table">
        {users.map((u) => (
          <article key={u.id} className="panel-row">
            <div>
              <h2>{u.name}</h2>
              <p>{u.email} · {u.platformRole} · {u.isCustomer ? "customer" : "staff"} · {u.isActive ? "on" : "off"}</p>
            </div>
            <div className="panel-actions">
              <button className="btn btn-ghost" type="button" onClick={() => void patch(u.id, { isActive: !u.isActive })}>
                {u.isActive ? "Deactivate" : "Activate"}
              </button>
              <button className="btn btn-quiet" type="button" onClick={() => void patch(u.id, { isCustomer: !u.isCustomer })}>
                Toggle customer
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => void remove(u.id)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
