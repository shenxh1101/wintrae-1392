import type { DialogueOption } from "@/types";

interface OptionButtonProps {
  option: DialogueOption;
  index: number;
  onClick: () => void;
  disabled?: boolean;
  showHint?: boolean;
}

const impactLabels: Record<string, { label: string; positive: boolean }> = {
  trust: { label: "信任度", positive: true },
  progress: { label: "进度", positive: true },
  info: { label: "信息", positive: true },
};

export default function OptionButton({
  option,
  index,
  onClick,
  disabled = false,
  showHint = false,
}: OptionButtonProps) {
  const impactEntries = Object.entries(option.impact).filter(
    ([, v]) => v !== undefined && v !== 0
  );
  const hasPositive = impactEntries.some(([, v]) => (v ?? 0) > 0);
  const hasNegative = impactEntries.some(([, v]) => (v ?? 0) < 0);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`option-btn group relative text-left ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      } ${option.isRisky ? "border-danger/30 hover:border-danger/60" : ""} ${
        option.isRecommended && showHint
          ? "border-success/30 hover:border-success/60 bg-success/5"
          : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="option-indicator w-8 h-8 rounded-lg bg-primary-100 text-primary-600 font-bold flex items-center justify-center flex-shrink-0 transition-all duration-200 text-sm">
          {String.fromCharCode(65 + index)}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm text-primary-800 leading-relaxed mb-2 group-hover:text-primary-900">
            {option.label}
          </p>

          {(impactEntries.length > 0 || option.isRisky || option.isRecommended) && (
            <div className="flex flex-wrap items-center gap-2">
              {impactEntries.map(([key, value]) => {
                const cfg = impactLabels[key];
                const v = value ?? 0;
                return (
                  <span
                    key={key}
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      v > 0
                        ? "bg-success/15 text-success"
                        : "bg-danger/15 text-danger"
                    }`}
                  >
                    {cfg.label} {v > 0 ? "+" : ""}
                    {v}
                  </span>
                );
              })}
              {option.isRisky && showHint && (
                <span className="tag tag-danger bg-danger/15 text-danger">
                  ⚠️ 风险选择
                </span>
              )}
              {option.isRecommended && showHint && (
                <span className="tag bg-success/15 text-success">
                  ✓ 推荐
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
