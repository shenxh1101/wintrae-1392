import { AlertCircle, Lightbulb, Flame, Users } from "lucide-react";
import type { SpeakerType, TimingHint } from "@/types";

interface DialogueBubbleProps {
  speaker: SpeakerType;
  speakerName: string;
  speakerAvatar?: string;
  content: string;
  isPlayer?: boolean;
  timingHint?: TimingHint;
  showFeedback?: boolean;
  feedback?: string;
}

const timingHintConfig: Record<
  string,
  { icon: any; label: string; className: string }
> = {
  发言时机: {
    icon: Lightbulb,
    label: "💡 发言时机",
    className: "bg-info/15 text-info border-info/30",
  },
  谨慎回应: {
    icon: AlertCircle,
    label: "⚠️ 谨慎回应",
    className: "bg-warning/20 text-warning-700 border-warning/30",
  },
  冲突场景: {
    icon: Flame,
    label: "🔥 冲突场景",
    className: "bg-danger/15 text-danger border-danger/30",
  },
  常规流程: {
    icon: Users,
    label: "📋 常规流程",
    className: "bg-primary-100 text-primary-600 border-primary-200",
  },
  关键决策: {
    icon: AlertCircle,
    label: "🎯 关键决策",
    className: "bg-accent-500/15 text-accent-600 border-accent-400/50",
  },
};

export default function DialogueBubble({
  speaker,
  speakerName,
  speakerAvatar,
  content,
  isPlayer = false,
  timingHint,
  showFeedback = false,
  feedback,
}: DialogueBubbleProps) {
  const hintCfg = timingHint ? timingHintConfig[timingHint] : null;
  const isOther = !isPlayer;

  return (
    <div
      className={`flex gap-3 mb-4 animate-slide-up ${
        isPlayer ? "flex-row-reverse" : "flex-row"
      }`}
    >
      <div className="flex-shrink-0">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-md border-2 border-white ${
            isPlayer
              ? "bg-gradient-to-br from-accent-400 to-accent-500"
              : speaker === "boss"
              ? "bg-gradient-to-br from-primary-400 to-primary-600"
              : speaker === "cross_dept"
              ? "bg-gradient-to-br from-danger-400 to-warning-500"
              : "bg-gradient-to-br from-info-400 to-info-600"
          }`}
        >
          {speakerAvatar || (isPlayer ? "🧑‍💼" : "👤")}
        </div>
      </div>

      <div className={`flex flex-col ${isPlayer ? "items-end" : "items-start"} max-w-[75%]`}>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-sm font-semibold text-primary-700">
            {isPlayer ? "你" : speakerName}
          </span>
          {hintCfg && (
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium border flex items-center gap-1`}
              style={{
                background: hintCfg.className.includes("bg-info")
                  ? "rgba(96,165,250,0.15)"
                  : hintCfg.className.includes("bg-warning")
                  ? "rgba(251,191,36,0.2)"
                  : hintCfg.className.includes("bg-danger")
                  ? "rgba(248,113,113,0.15)"
                  : hintCfg.className.includes("bg-accent")
                  ? "rgba(212,168,75,0.15)"
                  : "rgba(30,58,95,0.1)",
                color: hintCfg.className.includes("text-info")
                  ? "#2563eb"
                  : hintCfg.className.includes("text-warning")
                  ? "#b45309"
                  : hintCfg.className.includes("text-danger")
                  ? "#dc2626"
                  : hintCfg.className.includes("text-accent")
                  ? "#96702d"
                  : "#254a70",
              }}
            >
              {hintCfg.label}
            </span>
          )}
        </div>

        <div
          className={`${
            isPlayer ? "dialogue-bubble-player" : "dialogue-bubble-other"
          }`}
        >
          <p className="text-sm leading-relaxed">{content}</p>
        </div>

        {showFeedback && feedback && (
          <div className="mt-2 p-3 rounded-xl bg-accent-500/10 border border-accent-300/50 text-accent-700 text-sm animate-fade-in max-w-full">
            <div className="flex items-start gap-2">
              <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5 text-accent-500" />
              <p className="leading-relaxed">{feedback}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
