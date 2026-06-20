import { create } from "zustand";
import type {
  GameSession,
  Stats,
  DialogueHistoryEntry,
  TaskBoardResult,
  ReviewResult,
} from "@/types";
import { loadSession, saveSession, clearSession } from "@/utils/storage";
import { addStats } from "@/utils/scoring";

const initialStats: Stats = { trust: 60, progress: 50, info: 50 };

const getInitialState = (): GameSession => {
  const saved = loadSession();
  return (
    saved ?? {
      selectedCharacterId: null,
      currentLevelId: null,
      stats: { ...initialStats },
      baseStats: { ...initialStats },
      completedLevels: [],
      dialogueHistory: [],
      totalScore: 0,
      dialogueScore: 0,
      taskBoardScore: 0,
      taskBoardResult: null,
      currentNodeId: null,
      visitedNodeIds: [],
      reviewResult: null,
    }
  );
};

interface GameStore extends GameSession {
  setCharacter: (id: string, initialStats: Stats) => void;
  setCurrentLevel: (levelId: string) => void;
  updateStats: (delta: Partial<Stats>) => void;
  resetStats: () => void;
  addDialogueHistory: (entry: DialogueHistoryEntry) => void;
  addDialogueScore: (score: number) => void;
  addScore: (score: number) => void;
  setTaskBoardResult: (result: TaskBoardResult) => void;
  setCurrentNode: (nodeId: string) => void;
  markLevelComplete: (levelId: string) => void;
  markLevelCompleted: (levelId: string) => void;
  resetLevel: () => void;
  resetToNode: (historyIndex: number) => void;
  setReviewResult: (result: ReviewResult) => void;
  resetGame: () => void;
  persist: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...getInitialState(),

  setCharacter: (id: string, initialStats: Stats) => {
    set({
      selectedCharacterId: id,
      stats: { ...initialStats },
      baseStats: { ...initialStats },
    });
    get().persist();
  },

  setCurrentLevel: (levelId: string) => {
    const baseStats = get().baseStats;
    set({
      currentLevelId: levelId,
      stats: { ...baseStats },
      dialogueHistory: [],
      dialogueScore: 0,
      taskBoardScore: 0,
      taskBoardResult: null,
      currentNodeId: null,
      visitedNodeIds: [],
      totalScore: 0,
      reviewResult: null,
    });
    get().persist();
  },

  updateStats: (delta: Partial<Stats>) => {
    set((state) => ({
      stats: addStats(state.stats, delta),
    }));
    get().persist();
  },

  resetStats: () => {
    set((state) => ({
      stats: { ...state.baseStats },
    }));
    get().persist();
  },

  addDialogueHistory: (entry: DialogueHistoryEntry) => {
    set((state) => ({
      dialogueHistory: [...state.dialogueHistory, entry],
    }));
    get().persist();
  },

  addDialogueScore: (score: number) => {
    set((state) => ({
      dialogueScore: state.dialogueScore + score,
      totalScore: state.totalScore + score,
    }));
    get().persist();
  },

  addScore: (score: number) => {
    set((state) => ({
      totalScore: state.totalScore + score,
    }));
    get().persist();
  },

  setTaskBoardResult: (result: TaskBoardResult) => {
    set({
      taskBoardResult: result,
      taskBoardScore: result.rewardScore,
      totalScore: get().dialogueScore + result.rewardScore,
    });
    get().persist();
  },

  setCurrentNode: (nodeId: string) => {
    set((state) => ({
      currentNodeId: nodeId,
      visitedNodeIds: state.visitedNodeIds.includes(nodeId)
        ? state.visitedNodeIds
        : [...state.visitedNodeIds, nodeId],
    }));
    get().persist();
  },

  markLevelComplete: (levelId: string) => {
    set((state) => ({
      completedLevels: state.completedLevels.includes(levelId)
        ? state.completedLevels
        : [...state.completedLevels, levelId],
    }));
    get().persist();
  },

  markLevelCompleted: (levelId: string) => {
    get().markLevelComplete(levelId);
  },

  resetLevel: () => {
    const state = get();
    set({
      stats: { ...state.baseStats },
      dialogueHistory: [],
      dialogueScore: 0,
      taskBoardScore: 0,
      taskBoardResult: null,
      currentNodeId: null,
      visitedNodeIds: [],
      totalScore: 0,
      reviewResult: null,
    });
    get().persist();
  },

  resetToNode: (historyIndex: number) => {
    const state = get();
    const newHistory = state.dialogueHistory.slice(0, historyIndex);
    const newDialogueScore = newHistory.reduce(
      (acc, entry) => acc + (entry.scoreDelta || 0),
      0
    );

    let newStats = { ...state.baseStats };
    for (const entry of newHistory) {
      newStats = addStats(newStats, entry.statsDelta || entry.impact);
    }

    const nodeId = newHistory.length > 0
      ? newHistory[newHistory.length - 1].nodeId
      : state.currentNodeId;

    set({
      dialogueHistory: newHistory,
      dialogueScore: newDialogueScore,
      totalScore: newDialogueScore + state.taskBoardScore,
      stats: newStats,
      currentNodeId: nodeId,
    });
    get().persist();
  },

  setReviewResult: (result: ReviewResult) => {
    set({ reviewResult: result });
    get().persist();
  },

  resetGame: () => {
    clearSession();
    set({
      selectedCharacterId: null,
      currentLevelId: null,
      stats: { ...initialStats },
      baseStats: { ...initialStats },
      completedLevels: [],
      dialogueHistory: [],
      totalScore: 0,
      dialogueScore: 0,
      taskBoardScore: 0,
      taskBoardResult: null,
      currentNodeId: null,
      visitedNodeIds: [],
      reviewResult: null,
    });
  },

  persist: () => {
    const {
      selectedCharacterId,
      currentLevelId,
      stats,
      baseStats,
      completedLevels,
      dialogueHistory,
      totalScore,
      dialogueScore,
      taskBoardScore,
      taskBoardResult,
      currentNodeId,
      visitedNodeIds,
      reviewResult,
    } = get();
    saveSession({
      selectedCharacterId,
      currentLevelId,
      stats,
      baseStats,
      completedLevels,
      dialogueHistory,
      totalScore,
      dialogueScore,
      taskBoardScore,
      taskBoardResult,
      currentNodeId,
      visitedNodeIds,
      reviewResult,
    });
  },
}));
