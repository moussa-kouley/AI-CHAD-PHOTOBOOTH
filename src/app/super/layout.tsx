import { PanelNav } from "@/components/panel-nav";

const LINKS = [
  { href: "/super", label: "Vue", exact: true },
  { href: "/super/tenants", label: "Tenants" },
  { href: "/super/users", label: "Users" },
  { href: "/super/plans", label: "Plans" },
  { href: "/super/features", label: "Features" },
  { href: "/super/prompts", label: "Looks" },
  { href: "/super/frames", label: "Cadres" },
  { href: "/super/audit", label: "Audit" },
];

export default function SuperLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio-app panel-shell">
      <PanelNav homeHref="/super" title="Super Admin" links={LINKS} />
      <div className="studio-body panel-body">{children}</div>
    </div>
  );
}
