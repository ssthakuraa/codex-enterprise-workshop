import { Boxes, ListChecks, Users } from "lucide-react";
import type { ReactNode } from "react";
import type { Page } from "../navigation";
import { ModuleCard } from "../components/ui/ModuleCard";
import { PageHeader } from "../components/ui/PageHeader";

type ModuleTile = {
  id: Page | "customers-locked" | "orders-locked";
  title: string;
  status: "Available" | "Later lab";
  description: string;
  icon: ReactNode;
  metric: string;
  metricLabel: string;
  target?: Page;
};

const modules: ModuleTile[] = [
  {
    id: "catalog",
    title: "Catalog",
    status: "Available",
    description: "Items, price lists, and effective pricing used for the early context and implementation labs.",
    icon: <Boxes aria-hidden="true" size={22} />,
    metric: "Labs 01-05",
    metricLabel: "Starter capability",
    target: "catalog"
  },
  {
    id: "customers-locked",
    title: "Customers",
    status: "Later lab",
    description: "Customer onboarding, validation, idempotency, search, and browser verification.",
    icon: <Users aria-hidden="true" size={22} />,
    metric: "Labs 06-14",
    metricLabel: "Full-stack slice",
    target: undefined
  },
  {
    id: "orders-locked",
    title: "Orders",
    status: "Later lab",
    description: "Order read and submit workflows that connect planning, review, evals, and runtime proof.",
    icon: <ListChecks aria-hidden="true" size={22} />,
    metric: "Labs 15-22",
    metricLabel: "Enterprise workflow",
    target: undefined
  }
];

type DashboardPageProps = {
  onNavigate: (page: Page) => void;
};

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  return (
    <section className="dashboard-page">
      <PageHeader
        eyebrow="Starter app"
        title="Enterprise Workshop Dashboard"
        description="Use this shell as the stable product surface while each lab adds focused business capability through repeatable engineering practice."
      />

      <div className="dashboard-grid" aria-label="Application modules">
        {modules.map((module) => {
          const target = module.target;

          return (
            <ModuleCard
              key={module.id}
              title={module.title}
              status={module.status}
              description={module.description}
              icon={module.icon}
              metric={module.metric}
              metricLabel={module.metricLabel}
              actionLabel={target ? "Open " + module.title : "Locked"}
              disabled={!target}
              onAction={target ? () => onNavigate(target) : undefined}
            />
          );
        })}
      </div>
    </section>
  );
}