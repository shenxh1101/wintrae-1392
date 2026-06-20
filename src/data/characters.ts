import type { Character } from "@/types";

export const characters: Character[] = [
  {
    id: "char-1",
    name: "林晓",
    avatar: "👩‍💼",
    tags: ["细致严谨", "文科生", "社恐"],
    description:
      "中文系毕业，做事认真细致，文字功底好。但性格偏内向，在会议上发言容易紧张，需要学习主动表达的技巧。",
    initialStats: { trust: 55, progress: 50, info: 65 },
    bonus: "信息完整度初始 +15，阅读邮件速度更快",
  },
  {
    id: "char-2",
    name: "陈航",
    avatar: "👨‍💻",
    tags: ["技术背景", "理性派", "直来直去"],
    description:
      "计算机专业出身，逻辑清晰，善于解决问题。但说话有时太直接，容易在沟通中无意中得罪人，需要学习职场软技能。",
    initialStats: { trust: 50, progress: 65, info: 55 },
    bonus: "进度初始 +15，任务推进相关决策加成",
  },
  {
    id: "char-3",
    name: "苏晚晴",
    avatar: "👩‍🎨",
    tags: ["社牛达人", "情商高", "经验少"],
    description:
      "市场营销背景，性格开朗，擅长与人打交道。但专业知识不足，对项目细节了解不够深入，容易在技术讨论中露怯。",
    initialStats: { trust: 70, progress: 45, info: 45 },
    bonus: "信任度初始 +10，人际关系相关决策加成",
  },
  {
    id: "char-4",
    name: "王梓",
    avatar: "🧑‍💼",
    tags: ["全能型", "中庸之道", "无明显短板"],
    description:
      "管理专业毕业，各项能力均衡。没有特别突出的优势，但也没有明显短板，适合希望体验标准剧情的玩家。",
    initialStats: { trust: 60, progress: 55, info: 55 },
    bonus: "三维属性均衡 +5，决策容错率更高",
  },
];

export const getCharacterById = (id: string): Character | undefined =>
  characters.find((c) => c.id === id);
