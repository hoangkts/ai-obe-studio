import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { DevAuthPanel } from "@/components/layout/DevAuthPanel";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        <main className="page-content animate-fade">
          {children}
        </main>
      </div>
      <DevAuthPanel />
    </div>
  );
}
