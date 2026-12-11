import Link from "next/link";

export default function SetupPage() {
  return (
    <main className="panel-page" style={{ maxWidth: "40rem" }}>
      <p className="eyebrow">Setup</p>
      <h1 className="panel-title">Connect the database</h1>
      <p className="panel-lead">
        Admin panels need a real Supabase database password in <code>.env</code>. Guest kiosk can run without it;
        <code> /app </code> and <code>/super</code> cannot.
      </p>
      <ol className="panel-lead" style={{ display: "grid", gap: "0.75rem", paddingLeft: "1.2rem" }}>
        <li>
          Open{" "}
          <a href="https://supabase.com/dashboard/project/mntxmmagizuvinkbgfjw/settings/database" target="_blank" rel="noreferrer">
            Supabase → Database settings
          </a>{" "}
          and copy or reset the database password.
        </li>
        <li>
          In the project folder run:
          <pre className="panel-row" style={{ marginTop: "0.5rem", whiteSpace: "pre-wrap" }}>
{`bash scripts/set-db-password.sh`}
          </pre>
        </li>
        <li>Restart the app with <code>npm run dev</code>.</li>
        <li>
          Sign in at <Link href="/login">/login</Link> as{" "}
          <code>superadmin@abbaly.local</code> / <code>ChangeMeSuperAdmin1!</code>
        </li>
      </ol>
      <p className="panel-muted" style={{ marginTop: "1.5rem" }}>
        Schema + seed are already applied via <code>supabase db push</code> / <code>npm run db:seed:cli</code>.
      </p>
      <div className="panel-actions" style={{ marginTop: "1.5rem" }}>
        <Link className="btn btn-gold" href="/login">Login</Link>
        <Link className="btn btn-ghost" href="/dary">Festival DARY</Link>
        <Link className="btn btn-ghost" href="/">Accueil</Link>
      </div>
    </main>
  );
}
