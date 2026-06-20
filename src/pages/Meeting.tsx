import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Users,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  BookOpen,
} from "lucide-react";
import StatBar from "@/components/StatBar";
import DialogueBubble from "@/components/DialogueBubble";
import OptionButton from "@/components/OptionButton";
import { levels } from "@/data/levels";
import { getDialoguesByLevel, getDialogueNodeById, getFirstNodeByLevel } from "@/data/dialogues";
import { useGameStore } from "@/store/gameStore";
import type {
  DialogueHistoryEntry,
  Participant,
  DialogueOption,
} from "@/types";

export default function Meeting() {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    stats,
    updateStats,
    addScore,
    addDialogueHistory,
    dialogueHistory,
    resetToNode,
    currentLevelId,
    markLevelCompleted,
    setReviewResult,
  } = useGameStore();

  const level = useMemo(() => levels.find((l) => l.id === levelId), [levelId]);
  const levelDialogues = useMemo(
    () => (levelId ? getDialoguesByLevel(levelId) : []),
    [levelId]
  );

  const [showOptionHints, setShowOptionHints] = useState(false);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(
    null
  );
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackOption, setFeedbackOption] = useState<DialogueOption | null>(
    null
  );
  const [activeHistoryIndex, setActiveHistoryIndex] = useState<number | null>(
    null
  );
  const [justFinished, setJustFinished] = useState(false);

  const firstNode = getFirstNodeByLevel(levelId || "");
  const lastNextNodeId =
    dialogueHistory.length > 0
      ? dialogueHistory[dialogueHistory.length - 1].nextNodeId
      : null;

  const rawCurrentNode = useMemo(
    () => {
      if (activeHistoryIndex !== null) {
        const entry = dialogueHistory[activeHistoryIndex];
        return entry ? getDialogueNodeById(entry.nodeId) : null;
      }
      if (lastNextNodeId) {
        return getDialogueNodeById(lastNextNodeId);
      }
      return firstNode;
    },
    [activeHistoryIndex, lastNextNodeId, firstNode, dialogueHistory]
  );

  const isMeetingEnded = useMemo(() => {
    if (!rawCurrentNode) return false;
    if (rawCurrentNode.isEnding) return true;
    if (!rawCurrentNode.options || rawCurrentNode.options.length === 0) return true;
    return false;
  }, [rawCurrentNode]);

  const currentNode = useMemo(() => {
    if (isMeetingEnded && activeHistoryIndex === null) return null;
    return rawCurrentNode;
  }, [rawCurrentNode, isMeetingEnded, activeHistoryIndex]);

  const participantsMap = useMemo(() => {
    const m: Record<string, Participant> = {};
    level?.participants.forEach((p) => (m[p.role] = p));
    return m;
  }, [level]);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [dialogueHistory, showFeedback, showOptionHints]);

  const handleFinishMeeting = () => {
    setJustFinished(false);
    if (levelId) {
      markLevelCompleted(levelId);
    }
    setTimeout(() => {
      navigate(`/review/${levelId}`);
    }, 300);
  };

  const handleReplayNode = (historyIndex: number) => {
    resetToNode(historyIndex);
    setActiveHistoryIndex(null);
    setJustFinished(false);
  };

  useEffect(() => {
    if (isMeetingEnded && dialogueHistory.length > 0) {
      if (justFinished) {
        const timer = setTimeout(() => {
          handleFinishMeeting();
        }, 500);
        return () => clearTimeout(timer);
      } else if (activeHistoryIndex === null) {
        setActiveHistoryIndex(dialogueHistory.length - 1);
      }
    }
  }, [isMeetingEnded, dialogueHistory.length, activeHistoryIndex, justFinished]);

  const handleSelectOption = (option: DialogueOption, index: number) => {
    setSelectedOptionIndex(index);
    setFeedbackOption(option);

    updateStats(option.impact);
    addScore(option.score);

    const recommendedOption = currentNode?.options?.find((o) => o.isRecommended);
    const impRaw = option.improvements;
    const impArr: any[] = Array.isArray(impRaw) ? impRaw : impRaw ? [impRaw] : [];
    const normalizedImprovements = impArr.map((imp) => {
      if (typeof imp === "string") {
        return {
          type: "expression" as const,
          suggestion: imp,
        };
      }
      return imp;
    });

    const entry: DialogueHistoryEntry = {
      nodeId: currentNode!.id,
      optionId: option.id,
      selectedOptionId: option.id,
      selectedOptionLabel: option.label,
      recommendedOptionId: recommendedOption?.id || "",
      recommendedOptionLabel: recommendedOption?.label || "",
      timestamp: Date.now(),
      feedback: option.feedback,
      missedPoints: option.missedPoints || [],
      improvements: normalizedImprovements,
      nextNodeId: option.nextNodeId,
      statsDelta: option.impact,
      impact: option.impact,
      scoreDelta: option.score,
      score: option.score,
      question: currentNode?.content || "",
    };

    setTimeout(() => {
      setShowFeedback(true);
    }, 300);

    setTimeout(() => {
      addDialogueHistory(entry);
      setShowFeedback(false);
      setFeedbackOption(null);
      setSelectedOptionIndex(null);

      const nextNode = option.nextNodeId ? getDialogueNodeById(option.nextNodeId) : null;
      const isEnding = !nextNode || nextNode.isEnding || !nextNode.options || nextNode.options.length === 0;
      if (isEnding) {
        setJustFinished(true);
      }
    }, 2200);
  };

  if (!level) {
    return <div className="p-8">关卡不存在</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50/30 flex flex-col">
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-primary-100">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
            <button
              onClick={() => navigate(`/task-board/${levelId}`)}
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">返回任务看板</span>
            </button>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primary-50 border border-primary-100">
                <Users className="w-4 h-4 text-primary-500" />
                <span className="text-sm text-primary-600">
                  {level.participants.length + 1} 人参会
                </span>
              </div>
              <button
                onClick={() => setShowOptionHints(!showOptionHints)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all border ${
                  showOptionHints
                    ? "bg-accent-500/15 border-accent-400/40 text-accent-700"
                    : "bg-white border-primary-200 text-primary-600 hover:border-primary-300"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                {showOptionHints ? "隐藏提示" : "显示选项提示"}
              </button>
            </div>
          </div>

          <div className="max-w-4xl mx-auto mb-4">
            <StatBar stats={stats} />
          </div>

          <div className="flex items-center justify-between max-w-4xl mx-auto flex-wrap gap-3">
            <div>
              <div className="flex items-center gap-2 text-sm text-primary-500 mb-1">
                <span className="tag tag-high">{level.icon}</span>
                <span>第四步 · 会议对话阶段</span>
              </div>
              <h1 className="heading-md text-primary-800">{level.title}</h1>
              <p className="text-sm text-primary-600 mt-1">
                节点进度：{dialogueHistory.length} / {levelDialogues.length}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {dialogueHistory.length > 0 && (
                <div className="flex items-center gap-1 bg-white border border-primary-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() =>
                      setActiveHistoryIndex((prev) =>
                        prev === null
                          ? dialogueHistory.length - 1
                          : Math.max(0, prev - 1)
                      )
                    }
                    className="p-2 hover:bg-primary-50 transition-colors text-primary-600"
                    title="上一节点"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs px-2 text-primary-600 min-w-[100px] text-center">
                    {activeHistoryIndex !== null
                      ? `节点 ${activeHistoryIndex + 1} / ${dialogueHistory.length}`
                      : "历史记录"}
                  </span>
                  <button
                    onClick={() =>
                      setActiveHistoryIndex((prev) =>
                        prev === null ? prev : Math.min(dialogueHistory.length - 1, prev + 1)
                      )
                    }
                    className="p-2 hover:bg-primary-50 transition-colors text-primary-600"
                    title="下一节点"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {activeHistoryIndex !== null && (
                <>
                  <button
                    onClick={() => handleReplayNode(activeHistoryIndex)}
                    className="btn-outline inline-flex items-center gap-2 px-4 py-2 text-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>从该节点重玩</span>
                  </button>
                  {!isMeetingEnded && (
                    <button
                      onClick={() => setActiveHistoryIndex(null)}
                      className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm"
                    >
                      <ArrowRight className="w-4 h-4" />
                      <span>返回当前</span>
                    </button>
                  )}
                  {isMeetingEnded && (
                    <button
                      onClick={() => navigate(`/review/${levelId}`)}
                      className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>返回复盘</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto bg-gradient-to-b from-primary-50/30 to-white"
        >
          <div className="container mx-auto px-6 py-8 max-w-4xl">
            <div className="card p-5 mb-6 bg-gradient-to-r from-primary-50/80 to-accent-50/60 border-primary-200 animate-fade-in">
              <h3 className="font-semibold text-primary-800 mb-3 flex items-center gap-2">
                <Users className="w-5 h-5 text-primary-600" />
                <span>会议室</span>
              </h3>
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-accent-200 shadow-sm">
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-400 to-accent-500 flex items-center justify-center text-lg">
                    🧑‍💼
                  </span>
                  <div>
                    <div className="text-xs text-primary-500">你</div>
                    <div className="text-sm font-semibold text-primary-800">
                      项目助理
                    </div>
                  </div>
                </div>
                {level.participants.map((p) => (
                  <div
                    key={p.role}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-primary-100 shadow-sm"
                  >
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-lg">
                      {p.avatar}
                    </span>
                    <div>
                      <div className="text-xs text-primary-500">{p.title}</div>
                      <div className="text-sm font-semibold text-primary-800">
                        {p.name}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {dialogueHistory.map((entry, i) => {
              if (activeHistoryIndex !== null && i >= activeHistoryIndex) {
                return null;
              }
              const node = getDialogueNodeById(entry.nodeId);
              const option = node?.options.find((o) => o.id === entry.optionId);
              const participant = node
                ? participantsMap[node.speaker]
                : undefined;
              return (
                <div key={i} className="animate-fade-in">
                  {node && participant && (
                    <DialogueBubble
                      speaker={node.speaker}
                      speakerName={participant.name}
                      speakerAvatar={participant.avatar}
                      content={node.content}
                      timingHint={node.timingHint}
                    />
                  )}
                  {option && (
                    <DialogueBubble
                      speaker="colleague"
                      speakerName="你"
                      speakerAvatar="🧑‍💼"
                      content={option.label}
                      isPlayer
                    />
                  )}
                  {entry.feedback && (
                    <div className="ml-16 mb-5 p-4 rounded-xl bg-accent-500/10 border border-accent-300/40 animate-fade-in">
                      <div className="flex items-start gap-2">
                        <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 text-accent-500" />
                        <div>
                          <div className="text-xs font-semibold text-accent-700 mb-1">
                            反馈
                          </div>
                          <p className="text-sm text-accent-800 leading-relaxed">
                            {entry.feedback}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {activeHistoryIndex === null && currentNode && currentNode.options && currentNode.options.length > 0 && (
              <div className="animate-fade-in">
                {(() => {
                  const participant = participantsMap[currentNode.speaker];
                  return (
                    <DialogueBubble
                      speaker={currentNode.speaker}
                      speakerName={participant?.name || "参会者"}
                      speakerAvatar={participant?.avatar}
                      content={currentNode.content}
                      timingHint={currentNode.timingHint}
                      showFeedback={showFeedback}
                      feedback={feedbackOption?.feedback}
                    />
                  );
                })()}
              </div>
            )}

            {activeHistoryIndex !== null && (() => {
              const entry = dialogueHistory[activeHistoryIndex];
              if (!entry) return null;
              const node = getDialogueNodeById(entry.nodeId);
              const option = node?.options?.find((o) => o.id === entry.optionId);
              const participant = node ? participantsMap[node.speaker] : undefined;
              return (
                <div className="animate-fade-in">
                  {node && participant && (
                    <DialogueBubble
                      speaker={node.speaker}
                      speakerName={participant.name}
                      speakerAvatar={participant.avatar}
                      content={node.content}
                      timingHint={node.timingHint}
                    />
                  )}
                  {option && (
                    <DialogueBubble
                      speaker="colleague"
                      speakerName="你"
                      speakerAvatar="🧑‍💼"
                      content={option.label}
                      isPlayer
                    />
                  )}
                  {entry.feedback && (
                    <div className="ml-16 mb-5 p-4 rounded-xl bg-accent-500/10 border border-accent-300/40 animate-fade-in">
                      <div className="flex items-start gap-2">
                        <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 text-accent-500" />
                        <div>
                          <div className="text-xs font-semibold text-accent-700 mb-1">
                            当时的反馈
                          </div>
                          <p className="text-sm text-accent-800 leading-relaxed">
                            {entry.feedback}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="ml-16 mb-6 p-4 rounded-xl bg-primary-700/5 border border-primary-200/60 animate-fade-in">
                    <div className="flex items-start gap-2">
                      <RotateCcw className="w-4 h-4 flex-shrink-0 mt-0.5 text-primary-500" />
                      <div>
                        <div className="text-xs font-semibold text-primary-600 mb-1">
                          想试试不同的选择？
                        </div>
                        <p className="text-sm text-primary-700 leading-relaxed">
                          点击下方「从该节点重玩」按钮，看看不同的回应会带来什么结果。
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {activeHistoryIndex === null && currentNode && currentNode.options && currentNode.options.length > 0 && (
          <div className="sticky bottom-0 z-10 bg-gradient-to-t from-white via-white to-white/95 border-t border-primary-100">
            <div className="container mx-auto px-6 py-6 max-w-4xl">
              <div className="text-xs font-semibold text-primary-500 mb-3 uppercase tracking-wider">
                选择你的回应：
              </div>
              <div className="space-y-3">
                {currentNode.options.map((option, i) => (
                  <OptionButton
                    key={option.id}
                    option={option}
                    index={i}
                    onClick={() =>
                      selectedOptionIndex === null &&
                      handleSelectOption(option, i)
                    }
                    disabled={
                      selectedOptionIndex !== null &&
                      selectedOptionIndex !== i
                    }
                    showHint={showOptionHints}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {activeHistoryIndex !== null && (
          <div className="sticky bottom-0 z-10 bg-gradient-to-t from-primary-700 via-primary-700 to-primary-700/95 border-t border-primary-600 text-white">
            <div className="container mx-auto px-6 py-5 max-w-4xl">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-accent-300" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-accent-300">
                      历史查看模式
                    </div>
                    <div className="text-xs text-white/70">
                      {isMeetingEnded
                        ? "会议已结束，浏览历史节点或从任一节点重玩"
                        : "正在查看历史节点，可返回当前或从该节点重玩"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReplayNode(activeHistoryIndex)}
                    className="px-4 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-400 text-white text-sm font-medium transition-colors inline-flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    从该节点重玩
                  </button>
                  {isMeetingEnded ? (
                    <button
                      onClick={() => navigate(`/review/${levelId}`)}
                      className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-colors inline-flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      返回复盘
                    </button>
                  ) : (
                    <button
                      onClick={() => setActiveHistoryIndex(null)}
                      className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-colors inline-flex items-center gap-2"
                    >
                      <ArrowRight className="w-4 h-4" />
                      返回当前
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
