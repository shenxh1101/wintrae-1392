import { useState } from "react";
import {
  Clock,
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";
import type { AgendaItem } from "@/types";

type Priority = "high" | "medium" | "low";

interface AgendaCardProps {
  item: AgendaItem;
  onAddToAgenda?: () => void;
  addedToAgenda?: boolean;
  selectedPriority?: Priority;
  onPriorityChange?: (priority: Priority) => void;
  showActions?: boolean;
  showPrioritySelector?: boolean;
}

const priorityConfig: Record<
  Priority,
  { label: string; tagClass: string; icon: any; color: string }
> = {
  high: {
    label: "高优先级",
    tagClass: "tag-high",
    icon: ArrowUp,
    color: "border-danger bg-danger/5",
  },
  medium: {
    label: "中优先级",
    tagClass: "tag-medium",
    icon: Minus,
    color: "border-warning bg-warning/5",
  },
  low: {
    label: "低优先级",
    tagClass: "tag-low",
    icon: ArrowDown,
    color: "border-success bg-success/5",
  },
};

export default function AgendaCard({
  item,
  onAddToAgenda,
  addedToAgenda = false,
  selectedPriority,
  onPriorityChange,
  showActions = true,
  showPrioritySelector = true,
}: AgendaCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`card p-4 animate-slide-up transition-all duration-300 ${
        addedToAgenda ? "border-accent-300 ring-1 ring-accent-200" : ""
      } ${
        selectedPriority
          ? priorityConfig[selectedPriority].color
          : ""
      }`}
    >
      <div
        className="flex items-start gap-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h4 className="font-semibold text-primary-800 leading-snug">
              {item.title}
            </h4>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {item.isRisk && (
                <span className="tag tag-high">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  风险项
                </span>
              )}
              {showActions && !addedToAgenda && onAddToAgenda && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToAgenda();
                  }}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium bg-primary-700 text-white hover:bg-primary-600 transition-colors"
                >
                  添加
                </button>
              )}
              {addedToAgenda && (
                <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-success text-white">
                  <Check className="w-4 h-4" />
                  已添加
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 mb-2 text-xs text-primary-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              预计 {item.estimatedTime} 分钟
            </span>
            {expanded ? (
              <span className="flex items-center gap-1 text-primary-400">
                收起 <ChevronUp className="w-3.5 h-3.5" />
              </span>
            ) : (
              <span className="flex items-center gap-1 text-primary-400">
                展开 <ChevronDown className="w-3.5 h-3.5" />
              </span>
            )}
          </div>

          {expanded && (
            <div className="mt-3 p-3 bg-primary-50/50 rounded-lg border border-primary-100 animate-fade-in">
              <p className="text-sm text-primary-700 leading-relaxed">
                {item.description}
              </p>
              {item.isRisk && item.riskHint && (
                <div className="mt-3 p-2.5 rounded-lg bg-danger/5 border border-danger/20 text-danger text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>风险提示：{item.riskHint}</span>
                </div>
              )}
            </div>
          )}

          {showPrioritySelector && addedToAgenda && (
            <div className="mt-4 pt-3 border-t border-primary-100">
              <div className="text-xs text-primary-500 mb-2">
                请设定优先级：
              </div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(priorityConfig) as Priority[]).map((p) => {
                  const cfg = priorityConfig[p];
                  const Icon = cfg.icon;
                  const isSelected = selectedPriority === p;
                  return (
                    <button
                      key={p}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPriorityChange?.(p);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all border-2 ${
                        isSelected
                          ? `${cfg.tagClass} border-transparent shadow-sm scale-105`
                          : "bg-white border-primary-200 text-primary-500 hover:border-primary-300"
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
