import type { ReactNode } from "react";
import { PageHeader } from "./PageHeader";

type MaintenancePageProps = {
  className?: string;
  eyebrow: string;
  title: string;
  description: string;
  searchTitle: string;
  searchDescription: string;
  searchControl: ReactNode;
  filters?: ReactNode;
  children: ReactNode;
};

export function MaintenancePage({
  className,
  eyebrow,
  title,
  description,
  searchTitle,
  searchDescription,
  searchControl,
  filters,
  children
}: MaintenancePageProps) {
  return (
    <section className={`maintenance-page ${className ?? ""}`.trim()}>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />

      <section className="panel search-panel">
        <div className="panel-heading controls-heading">
          <div>
            <h2>{searchTitle}</h2>
            <span>{searchDescription}</span>
          </div>
          {searchControl}
        </div>
        {filters}
      </section>

      {children}
    </section>
  );
}
