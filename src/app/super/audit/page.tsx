"use client";

import { useEffect, useState } from "react";
import { readApiJson } from "@/lib/api-json";

type Log = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
  actor?: { email: string; name: string } | null;
};

export default function SuperAuditPage() {
  const [logs, setLogs] = useState<Log[]>([]);

  useEffect(() => {
    void (async () => {
      const data = await readApiJson<{ logs?: Log[] }>(await fetch("/api/super/audit"));
      setLogs(data.logs || []);
    })();
  }, []);

  return (
    <main className="panel-page">
      <p className="eyebrow">Audit</p>
      <h1 className="panel-title">Activity log</h1>
      <div className="panel-table">
        {logs.map((log) => (
          <article key={log.id} className="panel-row">
            <div>
              <h2>{log.action}</h2>
              <p>
                {log.entityType} {log.entityId || ""} · {log.actor?.email || "system"} ·{" "}
                {new Date(log.createdAt).toLocaleString()}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
