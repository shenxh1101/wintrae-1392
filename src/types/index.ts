export interface Stats {
  trust: number;
  progress: number;
  info: number;
}

export interface Character {
  id: string;
  name: string;
  avatar: string;
  tags: string[];
  description: string;
  initialStats: Stats;
  bonus: string;
}

export interface Level {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  description: string;
  icon: string;
  meetingTitle: string;
  participants: Participant[];
  taskTimeLimit: number;
  taskBoardDuration: number;
}

export interface Participant {
  id: string;
  role: "boss" | "colleague" | "cross_dept" | "client" | "player";
  name: string;
  title: string;
  avatar: string;
  color: string;
}

export type Priority = "high" | "medium" | "low";

export interface Email {
  id: string;
  from: string;
  fromRole: string;
  subject: string;
  preview: string;
  content: string;
  readingTime: number;
  isRead: boolean;
  isImportant: boolean;
  containsRisk?: boolean;
  relatedAgendaId?: string;
  levelId: string;
}

export interface AgendaItem {
  id: string;
  levelId: string;
  title: string;
  description: string;
  estimatedTime: number;
  correctPriority: Priority;
  isRisk: boolean;
  riskHint?: string;
}

export type SpeakerType =
  | "player"
  | "boss"
  | "colleague"
  | "cross_dept"
  | "client";

export type TimingHint =
  | "发言时机"
  | "谨慎回应"
  | "冲突场景"
  | "常规流程"
  | "关键决策";

export interface ImprovementItem {
  type: "expression" | "timing" | "content";
  suggestion: string;
  example?: string;
}

export interface DialogueOption {
  id: string;
  label: string;
  impact: Partial<Stats>;
  feedback: string;
  isRecommended?: boolean;
  isRisky?: boolean;
  nextNodeId: string;
  score: number;
  improvements?: ImprovementItem[] | string[] | string;
  missedPoints?: string[];
}

export interface DialogueNode {
  id: string;
  speaker: SpeakerType;
  speakerName: string;
  speakerAvatar?: string;
  content: string;
  timingHint?: TimingHint;
  options?: DialogueOption[];
  nextNodeId?: string;
  isEnding?: boolean;
  levelId: string;
}

export interface DialogueHistoryEntry {
  nodeId: string;
  optionId: string;
  selectedOptionId: string;
  selectedOptionLabel: string;
  recommendedOptionId: string;
  recommendedOptionLabel: string;
  impact: Partial<Stats>;
  timestamp: number;
  score: number;
  scoreDelta: number;
  improvements?: ImprovementItem[];
  missedPoints?: string[];
  question: string;
  feedback: string;
  nextNodeId: string;
  statsDelta: Partial<Stats>;
}

export interface TaskBoardResult {
  emailsRead: string[];
  totalEmails: number;
  agendaSelected: string[];
  totalAgendas: number;
  risksIdentified: string[];
  totalRisks: number;
  priorityMap: Record<string, Priority>;
  totalPriorities: number;
  correctPriorities: number;
  reward: number;
  rewardScore: number;
}

export interface GameSession {
  selectedCharacterId: string | null;
  currentLevelId: string | null;
  stats: Stats;
  baseStats: Stats;
  completedLevels: string[];
  dialogueHistory: DialogueHistoryEntry[];
  totalScore: number;
  dialogueScore: number;
  taskBoardScore: number;
  taskBoardResult: TaskBoardResult | null;
  currentNodeId: string | null;
  visitedNodeIds: string[];
  reviewResult: ReviewResult | null;
}

export interface GradeResult {
  grade: "S" | "A" | "B" | "C" | "D";
  score: number;
  stars: number;
}

export type Grade = GradeResult;

export interface ReviewResult {
  levelId: string;
  finalStats: Stats;
  baseStats: Stats;
  totalScore: number;
  dialogueScore: number;
  taskBoardScore: number;
  grade: GradeResult;
  gradeDescription: string;
  missedPoints: string[];
  missedItems: string[];
  improvements: ImprovementItem[];
  trustGain: number;
  progressGain: number;
  infoGain: number;
  nodeDetails: Array<{
    nodeId: string;
    question: string;
    selectedAnswer: string;
    recommendedAnswer: string;
    delta: Partial<Stats>;
    score: number;
    improvements?: ImprovementItem[];
  }>;
  taskBoardDetails: TaskBoardResult | null;
}
