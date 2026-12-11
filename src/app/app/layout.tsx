import { StudioNav } from "@/components/studio-nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio-app panel-shell">
      <StudioNav />
      <div className="studio-body panel-body">{children}</div>
    </div>
  );
}
