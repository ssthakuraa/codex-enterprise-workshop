import { BookOpen, Boxes, Code2, LayoutDashboard, ListChecks, Users } from "lucide-react";
import type { ReactNode } from "react";
import type { Page } from "../../navigation";

type AppLayoutProps = {
  children: ReactNode;
  activePage: Page;
  onNavigate: (page: Page) => void;
};

export function AppLayout({ children, activePage, onNavigate }: AppLayoutProps) {
  const topbarCopy: Record<Page, { eyebrow: string; title: string }> = {
    dashboard: { eyebrow: "Workshop dashboard", title: "Enterprise delivery map" },
    course: { eyebrow: "Course guide", title: "Labs, checkpoints, and recovery" },
    catalog: { eyebrow: "Basic course slice", title: "Items and price lists" },
    customers: { eyebrow: "Customer onboarding slice", title: "Onboard and search customers" },
    orders: { eyebrow: "Order workflow slice", title: "Read and submit orders" }
  };

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="brand">
          <Code2 aria-hidden="true" size={22} />
          <span>Codex Workshop</span>
        </div>
        <nav aria-label="Primary navigation" className="nav-list">
          <button aria-label="Dashboard" title="Dashboard" className={`nav-link ${activePage === "dashboard" ? "active" : ""}`} onClick={() => onNavigate("dashboard")}>
            <LayoutDashboard aria-hidden="true" size={18} />
            <span>Dashboard</span>
          </button>
          <button aria-label="Course Guide" title="Course Guide" className={`nav-link ${activePage === "course" ? "active" : ""}`} onClick={() => onNavigate("course")}>
            <BookOpen aria-hidden="true" size={18} />
            <span>Course Guide</span>
          </button>
          <button aria-label="Catalog" title="Catalog" className={`nav-link ${activePage === "catalog" ? "active" : ""}`} onClick={() => onNavigate("catalog")}>
            <Boxes aria-hidden="true" size={18} />
            <span>Catalog</span>
          </button>
          <button aria-label="Customers" title="Customers" className={`nav-link ${activePage === "customers" ? "active" : ""}`} onClick={() => onNavigate("customers")}>
            <Users aria-hidden="true" size={18} />
            <span>Customers</span>
          </button>
          <button aria-label="Orders" title="Orders" className={`nav-link ${activePage === "orders" ? "active" : ""}`} onClick={() => onNavigate("orders")}>
            <ListChecks aria-hidden="true" size={18} />
            <span>Orders</span>
          </button>
        </nav>
      </aside>
      <div className="app-main">
        <header className="app-topbar">
          <span>{topbarCopy[activePage].eyebrow}</span>
          <strong>{topbarCopy[activePage].title}</strong>
        </header>
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
