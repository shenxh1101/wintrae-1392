## 1. 架构设计

```mermaid
flowchart LR
    subgraph "前端层"
        A["React SPA (Vite构建)"]
        A1["页面层 Pages\n(首页/角色/关卡/看板/会议/复盘)"]
        A2["组件层 Components\n(卡片/对话框/进度条/雷达图等)"]
        A3["状态层 Zustand\n(游戏状态/角色状态/关卡进度)"]
        A4["路由层 React Router"]
        A5["样式层 Tailwind CSS"]
    end
    subgraph "数据层"
        B["本地 Mock 数据"]
        B1["角色数据 roles.ts"]
        B2["关卡数据 levels.ts"]
        B3["对话节点数据 dialogues.ts"]
        B4["邮件/议程/风险数据 tasks.ts"]
    end
    subgraph "工具层"
        C["Utils 工具函数"]
        C1["计分算法 scoring.ts"]
        C2["存储持久化 storage.ts"]
        C3["动画/计时 timers.ts"]
    end
    A --> A1
    A --> A2
    A --> A3
    A --> A4
    A --> A5
    A3 --> B
    A3 --> C
    A1 --> A2
```

## 2. 技术选型说明

- **前端框架**：React@18 + TypeScript
  - 理由：组件化开发适合游戏多页面结构，TypeScript提供类型安全保证复杂游戏逻辑的正确性
- **构建工具**：Vite@5
  - 理由：启动速度快，HMR体验好，适合前端开发快速迭代
- **初始化方式**：vite-init react-ts 模板（含react-router-dom、tailwindcss、zustand）
- **状态管理**：Zustand
  - 理由：轻量、简洁，适合游戏状态管理（信任度/进度/信息完整度等多维状态）
- **路由**：React Router DOM@6
  - 理由：管理6个页面路由切换
- **样式**：Tailwind CSS@3
  - 理由：快速构建卡片式UI，配合设计token实现统一设计风格
- **图标**：lucide-react
  - 理由：统一线性图标风格，体积小
- **后端**：纯前端项目，无后端服务
- **数据持久化**：LocalStorage 保存游戏进度
- **可视化**：原生 SVG 绘制雷达图（减少第三方依赖）

## 3. 路由定义

| 路由路径 | 页面名称 | 核心功能 |
|----------|----------|----------|
| `/` | 首页 Home | 游戏入口、开始新游戏、继续游戏 |
| `/character-select` | 角色选择页 CharacterSelect | 选择项目助理角色 |
| `/level-select` | 关卡选择页 LevelSelect | 选择4个关卡之一 |
| `/task-board/:levelId` | 任务看板页 TaskBoard | 阅读邮件、整理议程、排序优先级 |
| `/meeting/:levelId` | 会议对话页 Meeting | 对话交互、决策选择、状态变化 |
| `/review/:levelId` | 决策复盘页 Review | 得分展示、遗漏事项、改进建议、重玩 |

## 4. 数据模型定义

### 4.1 核心类型定义

```typescript
// 角色
interface Character {
  id: string;
  name: string;
  avatar: string;
  tags: string[];
  description: string;
  initialStats: Stats;
}

// 三维状态
interface Stats {
  trust: number;      // 信任度 0-100
  progress: number;   // 进度 0-100
  info: number;       // 信息完整度 0-100
}

// 关卡
interface Level {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  description: string;
  unlocked: boolean;
  icon: string;
}

// 邮件
interface Email {
  id: string;
  from: string;
  subject: string;
  preview: string;
  content: string;
  readingTime: number;  // 建议阅读时间（秒）
  isRead: boolean;
  isImportant: boolean;
  containsRisk?: boolean;
  relatedAgendaId?: string;
}

// 议程项
interface AgendaItem {
  id: string;
  title: string;
  description: string;
  estimatedTime: number;
  priority: 'high' | 'medium' | 'low';
  isRisk: boolean;
}

// 对话节点
interface DialogueNode {
  id: string;
  speaker: 'player' | 'boss' | 'colleague' | 'cross_dept' | 'client';
  speakerName: string;
  speakerAvatar?: string;
  content: string;
  timingHint?: '发言时机' | '谨慎回应' | '冲突场景' | '常规流程';
  options?: DialogueOption[];
  nextNodeId?: string;
  isEnding?: boolean;
}

// 对话选项
interface DialogueOption {
  id: string;
  label: string;
  impact: Partial<Stats>;
  feedback: string;
  isRecommended?: boolean;
  isRisky?: boolean;
  nextNodeId: string;
  score: number;
  improvements?: string;
  missedPoints?: string[];
}

// 游戏会话
interface GameSession {
  selectedCharacterId: string | null;
  currentLevelId: string | null;
  stats: Stats;
  completedLevels: string[];
  dialogueHistory: Array<{
    nodeId: string;
    selectedOptionId: string;
    timestamp: number;
  }>;
  totalScore: number;
}

// 复盘结果
interface ReviewResult {
  finalStats: Stats;
  totalScore: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  missedItems: string[];
  improvements: string[];
  nodeDetails: Array<{
    nodeId: string;
    question: string;
    selectedAnswer: string;
    recommendedAnswer: string;
    delta: Partial<Stats>;
  }>;
}
```

### 4.2 数据模型ER图

```mermaid
erDiagram
    CHARACTER ||--o{ GAME_SESSION : "has"
    LEVEL ||--o{ EMAIL : "contains"
    LEVEL ||--o{ AGENDA_ITEM : "contains"
    LEVEL ||--o{ DIALOGUE_NODE : "contains"
    DIALOGUE_NODE ||--o{ DIALOGUE_OPTION : "has"
    GAME_SESSION ||--o{ DIALOGUE_HISTORY_ENTRY : "records"
    DIALOGUE_NODE ||--o{ DIALOGUE_HISTORY_ENTRY : "refers to"
    DIALOGUE_OPTION ||--o{ DIALOGUE_HISTORY_ENTRY : "selected in"
```

## 5. 核心算法逻辑

### 5.1 计分算法

```
每个对话选项得分 = 基础分(50) + trustDelta*0.8 + progressDelta*0.8 + infoDelta*0.8
总得分 = Σ(各选项得分) + 任务看板奖励分
  - 任务看板奖励分：邮件全部阅读+30，议程全部识别+20，风险全部识别+20，优先级正确+30
等级评定：
  S: 总分 >= 420
  A: 总分 >= 360
  B: 总分 >= 300
  C: 总分 >= 240
  D: 总分 < 240
```

### 5.2 状态叠加规则

- 信任度、进度、信息完整度均为 0-100 区间，clamp 处理
- 每个选项的增量直接叠加，不做非线性变换
- 关键决策节点（标记为"冲突场景"）的增量权重 ×1.5

## 6. 目录结构设计

```
src/
├── components/          # 可复用组件
│   ├── StatBar.tsx      # 三维状态条
│   ├── RadarChart.tsx   # 雷达图
│   ├── EmailCard.tsx    # 邮件卡片
│   ├── AgendaCard.tsx   # 议程卡片
│   ├── DialogueBubble.tsx  # 对话气泡
│   ├── OptionButton.tsx    # 选项按钮
│   ├── CharacterCard.tsx   # 角色卡片
│   ├── LevelCard.tsx       # 关卡卡片
│   └── CountdownTimer.tsx  # 倒计时组件
├── pages/               # 页面组件
│   ├── Home.tsx
│   ├── CharacterSelect.tsx
│   ├── LevelSelect.tsx
│   ├── TaskBoard.tsx
│   ├── Meeting.tsx
│   └── Review.tsx
├── data/                # Mock数据
│   ├── characters.ts
│   ├── levels.ts
│   ├── emails.ts
│   ├── agendas.ts
│   └── dialogues/
│       ├── level1.ts
│       ├── level2.ts
│       ├── level3.ts
│       └── level4.ts
├── store/               # Zustand状态管理
│   └── gameStore.ts
├── hooks/               # 自定义Hooks
│   ├── useCountdown.ts
│   └── useScoring.ts
├── utils/               # 工具函数
│   ├── scoring.ts
│   ├── storage.ts
│   └── helpers.ts
├── types/               # 类型定义
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```
