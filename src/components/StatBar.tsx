import { Heart, TrendingUp, FileText } from "lucide-react";
import type { Stats } from "@/types";

interface StatBarProps {
  stats: Stats;
  showDelta?: Partial<Stats>;
  compact?: boolean;
}

const getStatColor = (value: number) => {
  if (value >= 80) return "bg-success";
  if (value >= 60) return "bg-info";
  if (value >= 40) return "bg-warning";
  return "bg-danger";
};

const StatItem = ({
  icon: Icon,
  label,
  value,
  delta,
  compact,
}: {
  icon: any;
  label: string;
  value: number;
  delta?: number;
  compact?: boolean;
}) => {
  const displayValue = Math.round(value);
  const color = getStatColor(value);

  return (
    <div className={`flex-1 ${compact ? "min-w-0" : ""}`}>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5 text-primary-700">
          <Icon className={`${compact ? "w-3.5 h-3.5" : "w-4 h-4"}`} />
          <span
            className={`font-medium ${compact ? "text-xs" : "text-sm"}`}
          >
            {label}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span
            className={`font-bold ${compact ? "text-sm" : "text-base"} text-primary-800`}
          >
            {displayValue}
          </span>
          {delta !== undefined && delta !== 0 && (
            <span
              className={`text-xs font-medium ${
                delta > 0 ? "text-success" : "text-danger"
              } animate-fade-in`}
            >
              {delta > 0 ? "+" : ""}
              {delta}
            </span>
          )}
        </div>
      </div>
      <div className="stat-bar">
        <div
          className={`stat-bar-fill ${color} transition-all duration-1000 ease-out`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
};

export default function StatBar({
  stats,
  showDelta,
  compact = false,
}: StatBarProps) {
  return (
    <div
      className={`flex ${
        compact ? "gap-4" : "gap-6"
      } p-4 bg-white/80 rounded-xl border border-primary-100 shadow-sm`}
    >
      <StatItem
        icon={Heart}
        label="信任度"
        value={stats.trust}
        delta={showDelta?.trust}
        compact={compact}
      />
      <StatItem
        icon={TrendingUp}
        label="进度"
        value={stats.progress}
        delta={showDelta?.progress}
        compact={compact}
      />
      <StatItem
        icon={FileText}
        label="信息完整度"
        value={stats.info}
        delta={showDelta?.info}
        compact={compact}
      />
    </div>
  );
}
