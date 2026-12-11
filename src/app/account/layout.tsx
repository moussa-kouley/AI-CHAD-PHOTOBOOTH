import { PanelNav } from "@/components/panel-nav";

const LINKS = [
  { href: "/account", label: "Galerie", exact: true },
  { href: "/account/link", label: "Lier un souvenir" },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio-app panel-shell">
      <PanelNav homeHref="/account" title="Client" links={LINKS} />
      <div className="studio-body panel-body">{children}</div>
    </div>
  );
}
