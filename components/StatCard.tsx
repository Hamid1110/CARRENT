import type { LucideIcon } from "lucide-react";
import Tilt3D from "./Tilt3D";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
  highlight?: boolean;
}

export default function StatCard({ label, value, hint, icon: Icon, highlight = false }: StatCardProps) {
  return (
    <Tilt3D max={12} className="h-full rounded-2xl">
      <div
        className={`h-full rounded-2xl p-5 [transform-style:preserve-3d] ${highlight ? "bg-ink text-white" : "border border-ink/10 bg-white shadow-sm"}`}
      >
        <div className="flex items-center justify-between">
          <p className={`text-sm ${highlight ? "text-white/60" : "text-ink/55"}`}>{label}</p>
          {Icon && (
            <span
              className={`pop-3d grid h-9 w-9 place-items-center rounded-xl ${highlight ? "bg-accent text-white" : "bg-brand-50 text-brand-700"}`}
            >
              <Icon className="h-4.5 w-4.5" />
            </span>
          )}
        </div>
        <p className="mt-2 font-display text-2xl font-extrabold tracking-tight">{value}</p>
        {hint && (
          <p className={`mt-1 text-xs font-semibold ${highlight ? "text-accent" : "text-emerald-700"}`}>{hint}</p>
        )}
      </div>
    </Tilt3D>
  );
}
