
import type { ReactNode } from "react";

type MetricCardProps = {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
};

function MetricCard({ label, value, detail, icon }: MetricCardProps) {
  return (
    <div className="metric-card">
      <div className="metric-card-top">
        <span>{label}</span>
        <span className="metric-icon">{icon}</span>
      </div>

      <h2>{value}</h2>
      <p>{detail}</p>
    </div>
  );
}

export default MetricCard;
