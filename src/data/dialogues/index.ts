import type { DialogueNode } from "@/types";
import { level1Dialogues } from "./level1";
import { level2Dialogues } from "./level2";
import { level3Dialogues } from "./level3";
import { level4Dialogues } from "./level4";

export const allDialogues: DialogueNode[] = [
  ...level1Dialogues,
  ...level2Dialogues,
  ...level3Dialogues,
  ...level4Dialogues,
];

export const getDialoguesByLevel = (levelId: string): DialogueNode[] =>
  allDialogues.filter((d) => d.levelId === levelId);

export const getDialogueNodeById = (
  nodeId: string
): DialogueNode | undefined => allDialogues.find((d) => d.id === nodeId);

export const getFirstNodeByLevel = (
  levelId: string
): DialogueNode | undefined => {
  const levelDialogues = getDialoguesByLevel(levelId);
  return levelDialogues.length > 0 ? levelDialogues[0] : undefined;
};
