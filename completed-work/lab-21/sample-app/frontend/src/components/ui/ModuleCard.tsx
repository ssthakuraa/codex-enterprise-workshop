import { ChevronRight, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "./Badge";

type ModuleCardProps = {
  title: string;
  status: "Available" | "Later lab";
  description: string;
  icon: ReactNode;
  metric: string;
  metricLabel: string;
  actionLabel: string;
  disabled?: boolean;
  onAction?: () => void;
};

export function ModuleCard({
  title,
  status,
  description,
  icon,
  metric,
  metricLabel,
  actionLabel,
  disabled = false,
  onAction
}: ModuleCardProps) {
  return (
    <section className="module-card">
      <div className="module-card-accent" />
      <div className="module-card-header">
        <div>
          <span className="module-card-eyebrow">{status}</span>
          <h2>{title}</h2>
        </div>
        <div className="module-card-icon">{icon}</div>
      </div>
      <p>{description}</p>
      <div className="module-card-footer">
        <div>
          <strong>{metric}</strong>
          <span>{metricLabel}</span>
        </div>
        <Badge tone={status === "Available" ? "success" : "neutral"}>{status}</Badge>
      </div>
      <button className={`module-action ${disabled ? "disabled" : ""}`} disabled={disabled} onClick={onAction}>
        {disabled ? <Lock aria-hidden="true" size={16} /> : null}
        <span>{actionLabel}</span>
        {!disabled ? <ChevronRight aria-hidden="true" size={16} /> : null}
      </button>
    </section>
  );
}
