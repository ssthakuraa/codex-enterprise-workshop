import type { ReactNode } from "react";

type KpiCardProps = {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
  tone?: "green" | "blue" | "amber" | "neutral";
};

export function KpiCard({ label, value, detail, icon, tone = "neutral" }: KpiCardProps) {
  return (
    <section className={`kpi-card kpi-${tone}`}>
      <div className="kpi-card-header">
        <span>{label}</span>
        <div className="kpi-icon">{icon}</div>
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </section>
  );
}
