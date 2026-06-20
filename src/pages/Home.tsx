import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PlayCircle,
  RefreshCw,
  BookOpen,
  MessageSquare,
  ClipboardList,
  Target,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useGameStore } from "@/store/gameStore";

export default function Home() {
  const navigate = useNavigate();
  const { selectedCharacterId, currentLevelId, completedLevels, resetGame } =
    useGameStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 100);
  }, []);

  const hasProgress = selectedCharacterId !== null;

  const handleNewGame = () => {
    if (hasProgress) {
      if (window.confirm("确定要开始新游戏吗？当前进度将被清除。")) {
        resetGame();
        navigate("/character-select");
      }
    } else {
      navigate("/character-select");
    }
  };

  const handleContinue = () => {
    if (currentLevelId) {
      if (completedLevels.includes(currentLevelId)) {
        navigate("/level-select");
      } else {
        navigate(`/task-board/${currentLevelId}`);
      }
    } else if (selectedCharacterId) {
      navigate("/level-select");
    } else {
      navigate("/character-select");
    }
  };

  const features = [
    {
      icon: ClipboardList,
      title: "任务看板",
      desc: "限时阅读邮件、整理议程、识别风险、排序优先级",
      color: "from-blue-500 to-blue-600",
    },
    {
      icon: MessageSquare,
      title: "会议对话",
      desc: "选择发言时机、回应冲突问题、做出正确决策",
      color: "from-amber-500 to-amber-600",
    },
    {
      icon: Target,
      title: "实时反馈",
      desc: "信任度、进度、信息完整度三维数值实时变化",
      color: "from-emerald-500 to-emerald-600",
    },
    {
      icon: BookOpen,
      title: "深度复盘",
      desc: "得分、遗漏事项、改进建议、可重玩单个节点",
      color: "from-rose-500 to-rose-600",
    },
  ];

  return (
    <div className="min-h-screen bg-hero-pattern bg-noise relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-radial from-accent-500/10 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-20 -left-20 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 -right-20 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />

      <div className="relative container mx-auto px-6 py-16 min-h-screen flex flex-col">
        <div
          className={`flex-1 flex flex-col items-center justify-center transition-all duration-700 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="text-center mb-12 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-500/15 border border-accent-400/30 text-accent-300 text-sm font-medium mb-6 animate-pulse-glow">
              <Sparkles className="w-4 h-4" />
              <span>职场新人会议沟通训练系统</span>
            </div>

            <h1 className="heading-xl text-white mb-6 text-balance leading-tight">
              职场会议
              <span className="gradient-text"> 沟通模拟器</span>
              <br />
              Meeting Pro
            </h1>

            <p className="text-primary-100/80 text-lg md:text-xl leading-relaxed mb-10 text-balance max-w-2xl mx-auto">
              扮演项目助理，在4种典型会议场景中做出决策。
              <br className="hidden md:block" />
              练习优先级判断、发言时机选择、冲突处理，成为职场沟通高手。
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-4">
              {hasProgress && (
                <button
                  onClick={handleContinue}
                  className="btn-primary inline-flex items-center justify-center gap-2 text-lg px-8 py-4 min-w-[200px]"
                >
                  <PlayCircle className="w-5 h-5" />
                  <span>继续游戏</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
              <button
                onClick={handleNewGame}
                className={`${
                  hasProgress ? "btn-outline" : "btn-primary"
                } inline-flex items-center justify-center gap-2 text-lg px-8 py-4 min-w-[200px] ${
                  hasProgress ? "text-white border-primary-300/50 hover:bg-primary-400/20" : ""
                }`}
              >
                {hasProgress ? (
                  <>
                    <RefreshCw className="w-5 h-5" />
                    <span>重新开始</span>
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-5 h-5" />
                    <span>开始游戏</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>

            {completedLevels.length > 0 && (
              <p className="text-accent-300/80 text-sm mt-4">
                已完成 {completedLevels.length} / 4 关卡
              </p>
            )}
          </div>

          <div
            className={`w-full max-w-5xl transition-all duration-1000 delay-300 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
            }`}
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {features.map((f, i) => (
                <div
                  key={i}
                  style={{ animationDelay: `${i * 150 + 300}ms` }}
                  className="glass-card p-5 hover:bg-white/80 transition-all duration-300 hover:-translate-y-1 animate-slide-up"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white mb-4 shadow-lg`}
                  >
                    <f.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif font-bold text-lg text-primary-800 mb-1.5">
                    {f.title}
                  </h3>
                  <p className="text-sm text-primary-600 leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-12 glass-card p-6 md:p-8">
              <h3 className="heading-md text-primary-800 mb-4 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-accent-500" />
                <span>四大关卡场景</span>
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { icon: "📋", t: "需求澄清会", d: "明确需求范围，避免后期返工，学习在模糊点提出关键问题" },
                  { icon: "📊", t: "进度同步会", d: "项目延期如实汇报又不伤信心，协调资源解决问题" },
                  { icon: "🤝", t: "跨部门协调会", d: "别人不配合怎么办？学习化解矛盾推动合作" },
                  { icon: "🔍", t: "项目复盘会", d: "功劳是谁的？锅又是谁的？学习担当又不背锅的艺术" },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-4 p-4 rounded-xl bg-white/60 hover:bg-white/90 transition-colors border border-primary-100/50"
                  >
                    <span className="text-3xl flex-shrink-0">{item.icon}</span>
                    <div>
                      <h4 className="font-semibold text-primary-800 mb-1">
                        {item.t}
                      </h4>
                      <p className="text-sm text-primary-600 leading-relaxed">
                        {item.d}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center text-primary-300/60 text-sm mt-12">
          © 2026 Meeting Pro · 职场沟通训练 · 所有场景均为虚构，请勿对号入座
        </div>
      </div>
    </div>
  );
}
