import { useNavigate } from "react-router-dom";
import { ArrowLeft, Map } from "lucide-react";
import LevelCard from "@/components/LevelCard";
import StatBar from "@/components/StatBar";
import { levels } from "@/data/levels";
import { useGameStore } from "@/store/gameStore";
import { getCharacterById } from "@/data/characters";

export default function LevelSelect() {
  const navigate = useNavigate();
  const {
    selectedCharacterId,
    completedLevels,
    stats,
    setCurrentLevel,
    resetLevel,
  } = useGameStore();

  const character = selectedCharacterId
    ? getCharacterById(selectedCharacterId)
    : null;

  const handleLevelClick = (levelId: string) => {
    resetLevel();
    setCurrentLevel(levelId);
    navigate(`/task-board/${levelId}`);
  };

  const isLevelUnlocked = (index: number) => {
    if (index === 0) return true;
    return completedLevels.includes(levels[index - 1].id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50/30">
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">返回首页</span>
          </button>

          {character && (
            <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white border border-primary-100 shadow-sm">
              <span className="text-3xl">{character.avatar}</span>
              <div>
                <div className="font-semibold text-primary-800 text-sm">
                  {character.name}
                </div>
                <div className="text-xs text-primary-500">
                  {character.tags.join(" · ")}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="max-w-4xl mx-auto mb-8">
          <StatBar stats={stats} />
        </div>

        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 text-primary-600 text-sm font-medium mb-4">
            <Map className="w-4 h-4" />
            <span>第二步 · 选择关卡</span>
          </div>
          <h1 className="heading-lg text-primary-800 mb-3">会议关卡地图</h1>
          <p className="text-primary-600 max-w-xl mx-auto">
            4个典型职场会议场景，由易到难依次解锁。
            <br />
            完成前一关才能进入下一关，每关都有任务看板和会议对话两个阶段。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {levels.map((level, i) => (
            <LevelCard
              key={level.id}
              level={level}
              unlocked={isLevelUnlocked(i)}
              completed={completedLevels.includes(level.id)}
              onClick={() => handleLevelClick(level.id)}
              index={i}
            />
          ))}
        </div>

        <div className="text-center mt-12 text-primary-500 text-sm">
          提示：建议按顺序通关，难度递增。每完成一关解锁下一关。
        </div>
      </div>
    </div>
  );
}
