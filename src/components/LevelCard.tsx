import { Lock, CheckCircle, Star, ChevronRight } from "lucide-react";
import type { Level } from "@/types";

interface LevelCardProps {
  level: Level;
  unlocked: boolean;
  completed: boolean;
  onClick: () => void;
  index: number;
}

export default function LevelCard({
  level,
  unlocked,
  completed,
  onClick,
  index,
}: LevelCardProps) {
  const difficultyStars = Array.from({ length: level.difficulty });

  return (
    <div
      onClick={unlocked ? onClick : undefined}
      style={{ animationDelay: `${index * 100}ms` }}
      className={`card-hover p-6 relative overflow-hidden animate-slide-up ${
        !unlocked
          ? "opacity-60 cursor-not-allowed grayscale hover:transform-none hover:shadow-card"
          : ""
      }`}
    >
      {completed && (
        <div className="absolute top-4 right-4 flex items-center gap-1 bg-success/15 text-success px-3 py-1 rounded-full text-xs font-medium">
          <CheckCircle className="w-3.5 h-3.5" />
          <span>已通关</span>
        </div>
      )}

      {!unlocked && (
        <div className="absolute inset-0 bg-primary-900/10 backdrop-blur-[2px] flex items-center justify-center z-10">
          <div className="flex flex-col items-center text-primary-700">
            <Lock className="w-10 h-10 mb-2" />
            <span className="text-sm font-medium">完成上一关解锁</span>
          </div>
        </div>
      )}

      <div
        className={`w-16 h-16 rounded-2xl flex items-center justify-center text-4xl mb-5 ${
          completed
            ? "bg-gradient-to-br from-success/20 to-success/10 border-2 border-success/30"
            : "bg-gradient-to-br from-primary-50 to-accent-50 border-2 border-primary-100"
        }`}
      >
        {level.icon}
      </div>

      <div className="flex items-center gap-1.5 mb-2">
        {difficultyStars.map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < level.difficulty ? "fill-accent-400 text-accent-400" : "text-primary-200"
            }`}
          />
        ))}
        <span className="text-xs text-primary-500 ml-2 font-medium">
          难度 {level.difficulty}/5
        </span>
      </div>

      <h3 className="heading-md text-primary-800 mb-1">{level.title}</h3>
      <p className="text-sm text-accent-600 font-medium mb-3">
        {level.subtitle}
      </p>
      <p className="text-sm text-primary-600 leading-relaxed line-clamp-3 mb-4">
        {level.description}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-primary-100">
        <span className="text-xs text-primary-500">
          👥 {level.participants.length} 人参会
        </span>
        <div
          className={`flex items-center gap-1 text-sm font-medium ${
            unlocked ? "text-primary-700" : "text-primary-400"
          }`}
        >
          <span>进入关卡</span>
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
