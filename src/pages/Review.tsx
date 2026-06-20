import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  RotateCcw,
  Award,
  AlertTriangle,
  Lightbulb,
  Target,
  ChevronRight,
  Star,
  Clock,
  TrendingUp,
  List,
  Sparkles,
  RefreshCw,
  Map,
} from "lucide-react";
import RadarChart from "@/components/RadarChart";
import StatBar from "@/components/StatBar";
import { levels } from "@/data/levels";
import { getCharacterById } from "@/data/characters";
import { useGameStore } from "@/store/gameStore";
import { calculateGrade, generateReviewResult } from "@/utils/scoring";
import type { DialogueHistoryEntry } from "@/types";

export default function Review() {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();

  const {
    selectedCharacterId,
    baseStats,
    stats,
    totalScore,
    dialogueHistory,
    taskBoardResult,
    completedLevels,
    currentLevelId,
    resetGame,
    resetLevel,
    setCurrentLevel,
    setReviewResult: setStoreReviewResult,
    reviewResult: storedReviewResult,
  } = useGameStore();

  const level = useMemo(() => levels.find((l) => l.id === levelId), [levelId]);
  const character = selectedCharacterId
    ? getCharacterById(selectedCharacterId)
    : null;

  const review = useMemo(() => {
    if (storedReviewResult && storedReviewResult.levelId === levelId) {
      return storedReviewResult;
    }
    const result = generateReviewResult(
      stats,
      baseStats,
      dialogueHistory,
      taskBoardResult,
      totalScore,
      levelId || ""
    );
    setStoreReviewResult(result);
    return result;
  }, [
    storedReviewResult,
    levelId,
    stats,
    baseStats,
    dialogueHistory,
    taskBoardResult,
    totalScore,
    setStoreReviewResult,
  ]);

  const grade = calculateGrade(totalScore);

  const hasNextLevel = useMemo(() => {
    const idx = levels.findIndex((l) => l.id === levelId);
    if (idx === -1 || idx >= levels.length - 1) return false;
    return completedLevels.includes(levels[idx].id);
  }, [levelId, completedLevels]);

  const nextLevel = useMemo(() => {
    const idx = levels.findIndex((l) => l.id === levelId);
    if (idx === -1 || idx >= levels.length - 1) return null;
    return levels[idx + 1];
  }, [levelId]);

  const gradeConfig: Record<string, { label: string; color: string; bg: string; border: string }> = {
    S: {
      label: "卓越 S",
      color: "text-accent-600",
      bg: "bg-gradient-to-br from-accent-400 to-accent-600",
      border: "border-accent-400",
    },
    A: {
      label: "优秀 A",
      color: "text-success",
      bg: "bg-gradient-to-br from-success-400 to-success-600",
      border: "border-success-400",
    },
    B: {
      label: "良好 B",
      color: "text-info",
      bg: "bg-gradient-to-br from-info-400 to-info-600",
      border: "border-info-400",
    },
    C: {
      label: "合格 C",
      color: "text-warning-600",
      bg: "bg-gradient-to-br from-warning-400 to-warning-600",
      border: "border-warning-400",
    },
    D: {
      label: "待提升 D",
      color: "text-danger",
      bg: "bg-gradient-to-br from-danger-400 to-danger-600",
      border: "border-danger-400",
    },
  };

  const gCfg = gradeConfig[grade.grade] || gradeConfig.D;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50/30">
      <div className="container mx-auto px-6 py-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <button
            onClick={() => navigate(`/meeting/${levelId}`)}
            className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">返回会议</span>
          </button>
          <button
            onClick={() => {
              if (window.confirm("确定要重新开始整个游戏吗？")) {
                resetGame();
                navigate("/");
              }
            }}
            className="inline-flex items-center gap-2 text-primary-500 hover:text-primary-700 transition-colors text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            <span>重置游戏</span>
          </button>
        </div>

        <div className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-500/15 border border-accent-400/30 text-accent-700 text-sm font-medium mb-4">
            <Award className="w-4 h-4" />
            <span>第五步 · 决策复盘</span>
          </div>
          <h1 className="heading-lg text-primary-800 mb-3">
            {level?.title} - 复盘报告
          </h1>
          <p className="text-primary-600">
            {character && (
              <span className="inline-flex items-center gap-2 mr-3">
                <span className="text-xl">{character.avatar}</span>
                <span>{character.name}</span>
              </span>
            )}
            已完成所有关卡 {completedLevels.length} / 4
          </p>
        </div>

        <div className={`card p-6 md:p-8 mb-6 ${gCfg.border} border-2 bg-gradient-to-br from-white via-white to-primary-50/30 shadow-xl animate-slide-up`}>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="text-center md:text-left">
              <div className={`w-32 h-32 mx-auto md:mx-0 rounded-2xl ${gCfg.bg} text-white flex items-center justify-center shadow-xl mb-4 md:mb-0`}>
                <div>
                  <div className="text-5xl font-black">{grade.grade}</div>
                  <div className="text-sm opacity-90 mt-1">评级</div>
                </div>
              </div>
            </div>

            <div className="flex-1 w-full">
              <div className="flex items-end justify-between mb-3">
                <div>
                  <div className="text-sm text-primary-500 mb-1">
                    综合得分
                  </div>
                  <div className={`text-4xl md:text-5xl font-black ${gCfg.color} gradient-text`}>
                    {grade.score.toLocaleString()}
                    <span className="text-lg text-primary-400 font-semibold ml-2">
                      / 500
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-primary-500 mb-1">
                    {gCfg.label}
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-6 h-6 ${
                          s <= grade.stars
                            ? "text-accent-400 fill-accent-400"
                            : "text-primary-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="w-full h-3 bg-primary-100 rounded-full overflow-hidden mb-4">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${gCfg.bg}`}
                  style={{ width: `${Math.min(100, (grade.score / 500) * 100)}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-success/10 border border-success/20">
                  <div className="text-success text-2xl font-bold">
                    +{review.trustGain}
                  </div>
                  <div className="text-xs text-success mt-1">信任度提升</div>
                </div>
                <div className="p-3 rounded-xl bg-info/10 border border-info/20">
                  <div className="text-info text-2xl font-bold">
                    +{review.progressGain}
                  </div>
                  <div className="text-xs text-info mt-1">进度提升</div>
                </div>
                <div className="p-3 rounded-xl bg-warning/10 border border-warning/20">
                  <div className="text-warning-700 text-2xl font-bold">
                    +{review.infoGain}
                  </div>
                  <div className="text-xs text-warning-700 mt-1">信息提升</div>
                </div>
              </div>
            </div>

            <div className="w-48 h-48 flex-shrink-0">
              <RadarChart
                stats={stats}
                baseStats={baseStats}
              />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <StatBar stats={stats} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="card p-6 animate-slide-up" style={{ animationDelay: "100ms" }}>
            <h3 className="heading-sm text-primary-800 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning-500" />
              <span>遗漏事项</span>
              <span className="tag tag-medium ml-2">
                {review.missedPoints.length} 项
              </span>
            </h3>
            {review.missedPoints.length === 0 ? (
              <div className="p-4 rounded-xl bg-success/10 border border-success/20 text-success text-center">
                🎉 太棒了！本次没有明显遗漏事项！
              </div>
            ) : (
              <ul className="space-y-3">
                {review.missedPoints.map((p, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-xl bg-warning/5 border border-warning/20"
                  >
                    <div className="w-6 h-6 rounded-full bg-warning/20 text-warning-700 flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-sm text-primary-700 leading-relaxed">{p}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card p-6 animate-slide-up" style={{ animationDelay: "200ms" }}>
            <h3 className="heading-sm text-primary-800 mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-accent-500" />
              <span>可改进表达建议</span>
              <span className="tag bg-accent-500/15 text-accent-700 ml-2">
                {review.improvements.length} 条
              </span>
            </h3>
            {review.improvements.length === 0 ? (
              <div className="p-4 rounded-xl bg-success/10 border border-success/20 text-success text-center">
                ⭐ 表现完美！请继续保持！
              </div>
            ) : (
              <ul className="space-y-3">
                {review.improvements.map((imp, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-xl bg-accent-500/8 border border-accent-300/30"
                  >
                    <div className="w-6 h-6 rounded-full bg-accent-500/20 text-accent-700 flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                      <Sparkles className="w-3 h-3" />
                    </div>
                    <div>
                      {imp.type === "expression" && (
                        <div className="text-xs text-accent-600 mb-1 font-semibold">
                          表达方式
                        </div>
                      )}
                      {imp.type === "timing" && (
                        <div className="text-xs text-accent-600 mb-1 font-semibold">
                          发言时机
                        </div>
                      )}
                      {imp.type === "content" && (
                        <div className="text-xs text-accent-600 mb-1 font-semibold">
                          内容完善
                        </div>
                      )}
                      <p className="text-sm text-primary-700 leading-relaxed">
                        {imp.suggestion}
                      </p>
                      {imp.example && (
                        <p className="text-xs text-primary-500 mt-2 italic bg-white/60 p-2 rounded-lg border border-primary-100">
                          示例："{imp.example}"
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="card p-6 mb-8 animate-slide-up" style={{ animationDelay: "300ms" }}>
          <h3 className="heading-sm text-primary-800 mb-4 flex items-center gap-2">
            <List className="w-5 h-5 text-info" />
            <span>对话记录回顾</span>
            <span className="tag tag-low ml-2">
              共 {dialogueHistory.length} 个决策
            </span>
          </h3>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {dialogueHistory.length === 0 ? (
              <div className="p-8 text-center text-primary-400">
                暂无对话记录
              </div>
            ) : (
              dialogueHistory.map((entry: DialogueHistoryEntry, i: number) => (
                <div
                  key={i}
                  className="p-4 rounded-xl border border-primary-100 bg-white hover:bg-primary-50/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-primary-100 text-primary-700 font-bold text-sm flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium text-primary-800">
                        节点 {i + 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap justify-end">
                      {Object.entries(entry.statsDelta).filter(([, v]) => v !== 0 && v !== undefined).map(([k, v]) => {
                        const cfg: Record<string, { label: string }> = {
                          trust: { label: "信任" },
                          progress: { label: "进度" },
                          info: { label: "信息" },
                        };
                        const val = v ?? 0;
                        return (
                          <span
                            key={k}
                            className={`text-xs px-2 py-0.5 rounded font-medium ${
                              val > 0
                                ? "bg-success/15 text-success"
                                : "bg-danger/15 text-danger"
                            }`}
                          >
                            {cfg[k]?.label} {val > 0 ? "+" : ""}
                            {val}
                          </span>
                        );
                      })}
                      {entry.scoreDelta !== 0 && (
                        <span className="text-xs px-2 py-0.5 rounded bg-accent-500/15 text-accent-700 font-medium">
                          得分 +{entry.scoreDelta}
                        </span>
                      )}
                    </div>
                  </div>
                  {entry.feedback && (
                    <p className="text-xs text-primary-600 pl-9 italic bg-primary-50/50 p-2 rounded-lg border border-primary-100/50 mt-2">
                      💡 {entry.feedback}
                    </p>
                  )}
                  {(entry.missedPoints?.length > 0 || entry.improvements?.length > 0) && (
                    <div className="mt-3 pt-3 border-t border-primary-100 ml-9 space-y-2">
                      {entry.missedPoints?.length > 0 && (
                        <div>
                          <div className="text-xs text-warning-700 font-semibold mb-1">
                            ⚠️ 遗漏
                          </div>
                          <ul className="text-xs text-primary-600 pl-3 space-y-1">
                            {entry.missedPoints.map((m, mi) => (
                              <li key={mi} className="list-disc">
                                {m}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {entry.improvements && (entry.improvements as any[]).length > 0 && (
                        <div>
                          <div className="text-xs text-accent-700 font-semibold mb-1">
                            ✨ 改进
                          </div>
                          <ul className="text-xs text-primary-600 pl-3 space-y-1">
                            {(entry.improvements as any[]).map((imp, ii) => (
                              <li key={ii} className="list-disc">
                                {typeof imp === "string" ? imp : imp.suggestion}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card p-6 md:p-8 bg-gradient-to-br from-primary-700 to-primary-800 text-white animate-slide-up" style={{ animationDelay: "400ms" }}>
          <h3 className="heading-md text-white mb-6 flex items-center gap-2">
            <Target className="w-6 h-6 text-accent-300" />
            <span>下一步行动</span>
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => {
                resetLevel();
                navigate(`/task-board/${levelId}`);
              }}
              className="p-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 transition-all text-left group"
            >
              <RotateCcw className="w-7 h-7 text-accent-300 mb-3 group-hover:rotate-180 transition-transform duration-500" />
              <div className="font-semibold text-white mb-1">重玩本关</div>
              <div className="text-xs text-white/70">回到任务看板，重新开始本关</div>
            </button>

            {hasNextLevel && nextLevel && (
              <button
                onClick={() => {
                  setCurrentLevel(nextLevel.id);
                  navigate(`/task-board/${nextLevel.id}`);
                }}
                className="p-5 rounded-xl bg-accent-500 hover:bg-accent-400 transition-all text-left shadow-xl"
              >
                <ChevronRight className="w-7 h-7 text-white mb-3" />
                <div className="font-semibold text-white mb-1">
                  下一关：{nextLevel.title}
                </div>
                <div className="text-xs text-white/90">
                  难度 {"★".repeat(nextLevel.difficulty)}
                  {"☆".repeat(5 - nextLevel.difficulty)}
                </div>
              </button>
            )}

            <button
              onClick={() => navigate("/level-select")}
              className="p-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 transition-all text-left"
            >
              <Map className="w-7 h-7 text-accent-300 mb-3" />
              <div className="font-semibold text-white mb-1">关卡地图</div>
              <div className="text-xs text-white/70">
                进度：{completedLevels.length}/4 已完成
              </div>
            </button>

            <button
              onClick={() => navigate("/")}
              className="p-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 transition-all text-left"
            >
              <Home className="w-7 h-7 text-accent-300 mb-3" />
              <div className="font-semibold text-white mb-1">返回首页</div>
              <div className="text-xs text-white/70">
                查看说明或重置进度
              </div>
            </button>
          </div>
        </div>

        {completedLevels.length === 4 && (
          <div className="mt-8 text-center animate-fade-in">
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-accent-400/20 to-success/20 border border-accent-400/40">
              <Award className="w-8 h-8 text-accent-500" />
              <div className="text-left">
                <div className="font-bold text-primary-800 text-lg">
                  🎊 恭喜通关全部 4 个关卡！
                </div>
                <div className="text-sm text-primary-600">
                  你的职场沟通能力已经有了显著提升，继续保持哦！
                </div>
              </div>
              <Clock className="w-6 h-6 text-success" />
            </div>
          </div>
        )}

        <div className="text-center text-primary-500/80 text-xs mt-12 pb-8">
          Meeting Pro · 职场会议沟通模拟器 · 帮助新人快速成长 💪
        </div>
      </div>
    </div>
  );
}
