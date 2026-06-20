import type {
  Stats,
  Grade,
  GradeResult,
  DialogueOption,
  TaskBoardResult,
  ReviewResult,
  DialogueHistoryEntry,
  ImprovementItem,
} from "@/types";

export const clampStats = (stats: Stats): Stats => ({
  trust: Math.max(0, Math.min(100, stats.trust)),
  progress: Math.max(0, Math.min(100, stats.progress)),
  info: Math.max(0, Math.min(100, stats.info)),
});

export const addStats = (base: Stats, delta: Partial<Stats>): Stats =>
  clampStats({
    trust: base.trust + (delta.trust ?? 0),
    progress: base.progress + (delta.progress ?? 0),
    info: base.info + (delta.info ?? 0),
  });

export const calculateOptionScore = (
  option: DialogueOption,
  isCritical: boolean = false
): number => {
  const multiplier = isCritical ? 1.5 : 1;
  const baseScore = 50;
  const impactScore =
    (option.impact.trust ?? 0) * 0.8 +
    (option.impact.progress ?? 0) * 0.8 +
    (option.impact.info ?? 0) * 0.8;
  return Math.round((baseScore + impactScore * multiplier) * (isCritical ? 1.2 : 1));
};

export const calculateTaskBoardReward = (result: {
  emailsRead: number;
  totalEmails: number;
  agendasIdentified: number;
  totalAgendas: number;
  risksIdentified: number;
  totalRisks: number;
  correctPriorities: number;
  totalPriorities: number;
}): number => {
  let score = 0;
  if (result.totalEmails > 0 && result.emailsRead === result.totalEmails)
    score += 30;
  if (
    result.totalAgendas > 0 &&
    result.agendasIdentified === result.totalAgendas
  )
    score += 20;
  if (
    result.totalRisks > 0 &&
    result.risksIdentified === result.totalRisks
  )
    score += 20;
  if (
    result.totalPriorities > 0 &&
    result.correctPriorities === result.totalPriorities
  )
    score += 30;
  return score;
};

export const calculateGrade = (totalScore: number): GradeResult => {
  let grade: "S" | "A" | "B" | "C" | "D" = "D";
  let stars = 1;
  const cappedScore = Math.min(500, Math.max(0, totalScore));

  if (cappedScore >= 420) {
    grade = "S";
    stars = 5;
  } else if (cappedScore >= 360) {
    grade = "A";
    stars = 4;
  } else if (cappedScore >= 300) {
    grade = "B";
    stars = 3;
  } else if (cappedScore >= 240) {
    grade = "C";
    stars = 2;
  } else {
    grade = "D";
    stars = 1;
  }

  return { grade, score: cappedScore, stars };
};

export const getGradeDescription = (grade: GradeResult): string => {
  const descriptions: Record<GradeResult["grade"], string> = {
    S: "沟通大师！你展现了出色的职场沟通能力，能够完美处理各种复杂场景。继续保持！",
    A: "沟通高手！你在大多数场景中都能做出正确判断，少数细节还有提升空间。",
    B: "合格新人！你掌握了基本的沟通原则，但在处理复杂冲突和优先级判断方面还需加强练习。",
    C: "初入职场！你对职场沟通有基本认知，但在发言时机、风险识别等方面需要更多练习。",
    D: "继续加油！职场沟通是门学问，建议重点学习会议礼仪、发言策略和冲突处理技巧。",
  };
  return descriptions[grade.grade];
};

export const generateReviewResult = (
  finalStats: Stats,
  baseStats: Stats,
  dialogueScore: number | DialogueHistoryEntry[],
  taskBoardScoreOrResult: number | TaskBoardResult | null,
  historyOrResult?: DialogueHistoryEntry[] | TaskBoardResult | null | number | string,
  maybeTaskBoardResult?: TaskBoardResult | null | number | string,
  maybeTotalScore?: number | string,
  maybeLevelId?: string
): ReviewResult => {
  let actualDialogueScore: number = 0;
  let actualTaskBoardScore: number = 0;
  let dialogueHistory: DialogueHistoryEntry[] = [];
  let taskBoardResult: TaskBoardResult | null = null;
  let totalScore: number = 0;
  let levelId: string = "";

  if (typeof dialogueScore === "number") {
    actualDialogueScore = dialogueScore;
  } else if (Array.isArray(dialogueScore)) {
    dialogueHistory = dialogueScore;
  }

  if (typeof taskBoardScoreOrResult === "number") {
    actualTaskBoardScore = taskBoardScoreOrResult;
  } else if (taskBoardScoreOrResult && typeof taskBoardScoreOrResult === "object") {
    taskBoardResult = taskBoardScoreOrResult;
  }

  if (Array.isArray(historyOrResult)) {
    dialogueHistory = historyOrResult;
  } else if (historyOrResult && typeof historyOrResult === "object") {
    taskBoardResult = historyOrResult;
  } else if (typeof historyOrResult === "number") {
    totalScore = historyOrResult;
  }

  if (maybeTaskBoardResult && typeof maybeTaskBoardResult === "object") {
    taskBoardResult = maybeTaskBoardResult;
  } else if (typeof maybeTaskBoardResult === "number") {
    totalScore = maybeTaskBoardResult;
  } else if (typeof maybeTaskBoardResult === "string") {
    levelId = maybeTaskBoardResult;
  }

  if (typeof maybeTotalScore === "number") {
    totalScore = maybeTotalScore;
  } else if (typeof maybeTotalScore === "string") {
    levelId = maybeTotalScore;
  }

  if (typeof maybeLevelId === "string") {
    levelId = maybeLevelId;
  }

  if (dialogueHistory.length > 0 && actualDialogueScore === 0) {
    actualDialogueScore = dialogueHistory.reduce(
      (acc, e) => acc + (e.scoreDelta || e.score || 0),
      0
    );
  }

  if (taskBoardResult && actualTaskBoardScore === 0) {
    actualTaskBoardScore = taskBoardResult.rewardScore || taskBoardResult.reward || 0;
  }

  if (totalScore === 0) {
    totalScore = actualDialogueScore + actualTaskBoardScore;
  }

  const grade = calculateGrade(totalScore);

  const trustGain = Math.max(0, finalStats.trust - baseStats.trust);
  const progressGain = Math.max(0, finalStats.progress - baseStats.progress);
  const infoGain = Math.max(0, finalStats.info - baseStats.info);

  const nodeDetails = dialogueHistory.map((entry) => ({
    nodeId: entry.nodeId,
    question: entry.question || "",
    selectedAnswer: entry.selectedOptionLabel || entry.optionId || "",
    recommendedAnswer: entry.recommendedOptionLabel || "",
    delta: entry.statsDelta || entry.impact,
    score: entry.scoreDelta || entry.score || 0,
    improvements: entry.improvements as ImprovementItem[] | undefined,
  }));

  const missedPoints: string[] = [];
  const improvements: ImprovementItem[] = [];

  if (taskBoardResult) {
    const emailsReadCount = Array.isArray(taskBoardResult.emailsRead)
      ? taskBoardResult.emailsRead.length
      : 0;
    if (emailsReadCount < (taskBoardResult.totalEmails || 0)) {
      missedPoints.push(
        `未读完所有邮件（${emailsReadCount}/${taskBoardResult.totalEmails}），可能遗漏重要信息`
      );
    }
    const agendaCount = Array.isArray(taskBoardResult.agendaSelected)
      ? taskBoardResult.agendaSelected.length
      : 0;
    if (agendaCount < (taskBoardResult.totalAgendas || 0)) {
      missedPoints.push(
        `部分议程项未识别（${agendaCount}/${taskBoardResult.totalAgendas}）`
      );
    }
    const riskCount = Array.isArray(taskBoardResult.risksIdentified)
      ? taskBoardResult.risksIdentified.length
      : 0;
    if (riskCount < (taskBoardResult.totalRisks || 0)) {
      missedPoints.push(
        `未识别出全部风险点（${riskCount}/${taskBoardResult.totalRisks}）`
      );
      improvements.push({
        type: "content",
        suggestion: "建议仔细阅读每封邮件，标注潜在风险关键词如「延期」「资源不足」「客户投诉」等",
      });
    }
    if ((taskBoardResult.correctPriorities || 0) < (taskBoardResult.totalPriorities || 0)) {
      improvements.push({
        type: "content",
        suggestion: "优先级排序原则：风险项 > 客户相关 > 上级关注 > 一般事项",
      });
    }
  }

  const totalMissed = dialogueHistory.reduce(
    (acc, entry) => acc + (entry.missedPoints?.length ?? 0),
    0
  );
  if (totalMissed > 0) {
    dialogueHistory.forEach((entry) => {
      entry.missedPoints?.forEach((p) => missedPoints.push(p));
      if (Array.isArray(entry.improvements)) {
        entry.improvements.forEach((imp) => {
          if (typeof imp === "object") {
            improvements.push(imp);
          } else {
            improvements.push({
              type: "expression",
              suggestion: String(imp),
            });
          }
        });
      }
    });
  }

  if (improvements.length === 0) {
    improvements.push({
      type: "content",
      suggestion: "表现优秀！建议尝试不同策略，对比不同选择的结果，加深理解。",
    });
  }

  if (missedPoints.length === 0) {
    missedPoints.push("暂无明显遗漏，继续保持！");
  }

  return {
    levelId,
    finalStats,
    baseStats,
    totalScore,
    dialogueScore: actualDialogueScore,
    taskBoardScore: actualTaskBoardScore,
    grade,
    gradeDescription: getGradeDescription(grade),
    missedPoints: [...new Set(missedPoints)],
    missedItems: [...new Set(missedPoints)],
    improvements: improvements.filter(
      (imp, idx, arr) =>
        arr.findIndex(
          (x) => x.suggestion === imp.suggestion && x.type === imp.type
        ) === idx
    ),
    trustGain,
    progressGain,
    infoGain,
    nodeDetails,
    taskBoardDetails: taskBoardResult,
  };
};
