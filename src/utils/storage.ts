import type { GameSession } from "@/types";

const STORAGE_KEY = "meeting-pro-game-session";

export const saveSession = (session: GameSession): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch (e) {
    console.error("Failed to save session:", e);
  }
};

export const loadSession = (): GameSession | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data) as GameSession;
    }
  } catch (e) {
    console.error("Failed to load session:", e);
  }
  return null;
};

export const clearSession = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Failed to clear session:", e);
  }
};
