import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ListOrdered,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import CountdownTimer from "@/components/CountdownTimer";
import EmailCard from "@/components/EmailCard";
import AgendaCard from "@/components/AgendaCard";
import StatBar from "@/components/StatBar";
import { levels } from "@/data/levels";
import { emailsByLevel, agendaByLevel } from "@/data/tasks";
import { useGameStore } from "@/store/gameStore";
import type { Priority } from "@/types";

type PriorityMap = Record<string, Priority>;

export default function TaskBoard() {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();

  const {
    stats,
    setTaskBoardResult,
    taskBoardResult,
    updateStats,
    addScore,
  } = useGameStore();

  const level = useMemo(() => levels.find((l) => l.id === levelId), [levelId]);
  const levelEmails = useMemo(
    () => (levelId ? emailsByLevel[levelId] || [] : []),
    [levelId]
  );
  const levelAgenda = useMemo(
    () => (levelId ? agendaByLevel[levelId] || [] : []),
    [levelId]
  );

  const [activeTab, setActiveTab] = useState<"email" | "agenda">("email");
  const [readEmails, setReadEmails] = useState<Set<string>>(new Set());
  const [addedToAgenda, setAddedToAgenda] = useState<Set<string>>(new Set());
  const [priorityMap, setPriorityMap] = useState<PriorityMap>(
    taskBoardResult?.priorityMap || {}
  );
  const [identifiedRisks, setIdentifiedRisks] = useState<Set<string>>(new Set());

  const allRisksInAgenda = levelAgenda.filter((a) => a.isRisk);
  const readCount = readEmails.size;
  const totalEmails = levelEmails.length;
  const addedCount = addedToAgenda.size;
  const totalAgenda = levelAgenda.length;
  const risksIdentified = identifiedRisks.size;
  const totalRisks = allRisksInAgenda.length;

  const handleMarkRead = (emailId: string) => {
    setReadEmails((prev) => new Set(prev).add(emailId));
  };

  const handleAddToAgenda = (itemId: string) => {
    setAddedToAgenda((prev) => new Set(prev).add(itemId));
  };

  const handlePriorityChange = (itemId: string, priority: Priority) => {
    setPriorityMap((prev) => ({ ...prev, [itemId]: priority }));
  };

  const handleIdentifyRisk = (itemId: string) => {
    setIdentifiedRisks((prev) => new Set(prev).add(itemId));
  };

  const handleStartMeeting = () => {
    const readEmailsScore = readCount === totalEmails ? 30 : (readCount / totalEmails) * 30;
    
    let agendaCoverScore = 20;
    levelAgenda.forEach((a) => {
      if (!addedToAgenda.has(a.id)) {
        agendaCoverScore -= 20 / totalAgenda;
      }
    });
    agendaCoverScore = Math.max(0, agendaCoverScore);

    let priorityScore = 20;
    let correctCount = 0;
    addedToAgenda.forEach((itemId) => {
      const item = levelAgenda.find((a) => a.id === itemId);
      if (item && priorityMap[itemId] === item.correctPriority) {
        correctCount++;
      }
    });
    if (addedCount > 0) {
      priorityScore = (correctCount / addedCount) * 20;
    }

    const riskScore = totalRisks > 0 ? (risksIdentified / totalRisks) * 30 : 30;

    const reward = Math.round(readEmailsScore + agendaCoverScore + priorityScore + riskScore);

    if (readEmailsScore > 0) addScore(readEmailsScore);
    if (agendaCoverScore > 0) addScore(agendaCoverScore);
    if (priorityScore > 0) addScore(priorityScore);
    if (riskScore > 0) addScore(riskScore);

    const trustDelta = risksIdentified === totalRisks ? 10 : risksIdentified >= totalRisks / 2 ? 5 : 0;
    const infoDelta = readCount === totalEmails ? 10 : readCount >= totalEmails / 2 ? 5 : 0;
    const progressDelta = correctCount >= Math.ceil(addedCount / 2) ? 5 : 0;
    updateStats({ trust: trustDelta, progress: progressDelta, info: infoDelta });

    setTaskBoardResult({
      emailsRead: Array.from(readEmails),
      totalEmails,
      agendaSelected: Array.from(addedToAgenda),
      totalAgendas: totalAgenda,
      risksIdentified: Array.from(identifiedRisks),
      totalRisks,
      priorityMap,
      totalPriorities: addedCount,
      correctPriorities: correctCount,
      reward,
      rewardScore: reward,
    });

    navigate(`/meeting/${levelId}`);
  };

  if (!level) {
    return <div className="p-8">关卡不存在</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50/30">
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-primary-100">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
            <button
              onClick={() => navigate("/level-select")}
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">返回关卡选择</span>
            </button>
            <CountdownTimer
              initialSeconds={level.taskBoardDuration}
              onComplete={handleStartMeeting}
            />
          </div>

          <div className="max-w-4xl mx-auto mb-4">
            <StatBar stats={stats} />
          </div>

          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div>
              <div className="flex items-center gap-2 text-sm text-primary-500 mb-1">
                <span className="tag tag-high">{level.icon}</span>
                <span>第三步 · 任务看板阶段</span>
              </div>
              <h1 className="heading-md text-primary-800">
                {level.title} - 准备阶段
              </h1>
              <p className="text-sm text-primary-600 mt-1">{level.description}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6 max-w-5xl">
        <div className="flex gap-4 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab("email")}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all whitespace-nowrap ${
              activeTab === "email"
                ? "bg-primary-700 text-white shadow-lg"
                : "bg-white border border-primary-200 text-primary-600 hover:border-primary-300"
            }`}
          >
            <Mail className="w-5 h-5" />
            <span>邮件阅读</span>
            <span className={`px-2 py-0.5 rounded-full text-xs ${
              activeTab === "email"
                ? "bg-white/20"
                : "bg-primary-100 text-primary-700"
            }`}>
              {readCount}/{totalEmails}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("agenda")}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all whitespace-nowrap ${
              activeTab === "agenda"
                ? "bg-primary-700 text-white shadow-lg"
                : "bg-white border border-primary-200 text-primary-600 hover:border-primary-300"
            }`}
          >
            <ListOrdered className="w-5 h-5" />
            <span>议程整理</span>
            <span className={`px-2 py-0.5 rounded-full text-xs ${
              activeTab === "agenda"
                ? "bg-white/20"
                : "bg-primary-100 text-primary-700"
            }`}>
              {addedCount}/{totalAgenda}
            </span>
          </button>
        </div>

        <div className="glass-card p-5 md:p-6 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <CheckCircle2 className={`w-5 h-5 ${readCount === totalEmails ? "text-success" : "text-primary-400"}`} />
                <div>
                  <div className="text-xs text-primary-500">邮件阅读</div>
                  <div className="text-sm font-semibold text-primary-800">
                    {readCount}/{totalEmails} 已读
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ListOrdered className={`w-5 h-5 ${addedCount === totalAgenda ? "text-success" : "text-primary-400"}`} />
                <div>
                  <div className="text-xs text-primary-500">议程添加</div>
                  <div className="text-sm font-semibold text-primary-800">
                    {addedCount}/{totalAgenda} 项
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className={`w-5 h-5 ${risksIdentified === totalRisks && totalRisks > 0 ? "text-success" : "text-warning"}`} />
                <div>
                  <div className="text-xs text-primary-500">风险识别</div>
                  <div className="text-sm font-semibold text-primary-800">
                    {risksIdentified}/{totalRisks} 项
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-info" />
                <div>
                  <div className="text-xs text-primary-500">议程优先级</div>
                  <div className="text-sm font-semibold text-primary-800">
                    {Object.keys(priorityMap).length}/{addedCount} 已设定
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleStartMeeting}
              disabled={addedCount === 0}
              className="btn-primary inline-flex items-center gap-2 px-6 py-3"
            >
              <span>开始会议</span>
              <ChevronRight className="w-5 h-5" />
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {activeTab === "email" && (
          <div className="space-y-4">
            {levelEmails.length === 0 ? (
              <div className="card p-12 text-center text-primary-500">
                本关卡暂无邮件
              </div>
            ) : (
              levelEmails.map((email, i) => (
                <div key={email.id} style={{ animationDelay: `${i * 80}ms` }}>
                  <EmailCard
                    email={{ ...email, isRead: readEmails.has(email.id) }}
                    onRead={() => handleMarkRead(email.id)}
                  />
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "agenda" && (
          <div className="space-y-4">
            {levelAgenda.length === 0 ? (
              <div className="card p-12 text-center text-primary-500">
                本关卡暂无议程项
              </div>
            ) : (
              levelAgenda.map((item, i) => {
                const isAdded = addedToAgenda.has(item.id);
                return (
                  <div key={item.id} style={{ animationDelay: `${i * 80}ms` }}>
                    <AgendaCard
                      item={item}
                      addedToAgenda={isAdded}
                      selectedPriority={priorityMap[item.id]}
                      onAddToAgenda={() => handleAddToAgenda(item.id)}
                      onPriorityChange={(p) =>
                        handlePriorityChange(item.id, p)
                      }
                    />
                    {isAdded && item.isRisk && (
                      <div className="mt-2 ml-4 flex justify-end">
                        {identifiedRisks.has(item.id) ? (
                          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-success/10 text-success text-sm font-medium border border-success/30">
                            <CheckCircle2 className="w-4 h-4" />
                            已标记为风险
                          </span>
                        ) : (
                          <button
                            onClick={() => handleIdentifyRisk(item.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-warning/10 text-warning-700 text-sm font-medium border border-warning/30 hover:bg-warning/20 transition-colors"
                          >
                            <AlertTriangle className="w-4 h-4" />
                            识别为风险项
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
