# TypeQuest（打字闯关）MVP 实施计划

> 工作名 **TypeQuest / 打字闯关**，名称集中在 `apps/web/src/config.ts`，后续可一处改名。

## 1. 目标与调研结论

### 1.1 目标
做一个「像玩游戏一样，用打字练英文句子」的 Web 应用，第一版交付可完整体验的单机闭环：

选课程包 → 选关卡 → 看中文敲英文 → 逐词即时反馈 / 连击 / Perfect → 本关结算评级 → 解锁下一关 → 刷新后进度仍在。

### 1.2 开源调研结论（已完成）
- 参考产品 **julebu.co（句乐部）** 的开源原型就是 **[cuixueshe/earthworm](https://github.com/cuixueshe/earthworm)**：11,288 stars、1,373 forks、TypeScript、**AGPL-3.0**、最近推送 2026-11-30。
- 其技术栈：Nuxt 3 + Vue + Pinia + Tailwind/daisyUI；NestJS + Drizzle + PostgreSQL + Redis + Logto。
- 已核对其核心玩法代码：课程包/课程/句子三级结构、中文提示、逐词输入校验、显示答案、发音、掌握标记、结算。
- **结论：借鉴玩法与数据模型，不复制代码。** AGPL-3.0 具有传染性，直接复制会要求本项目整体开源；用户已确认走「自研」路线。

### 1.3 已确认决策
| 决策项 | 选择 |
| --- | --- |
| 落地方式 | 自研：React + Vite + shadcn + Hono + Prisma + PostgreSQL |
| MVP 范围 | 核心练习闭环（不做账号/云同步/间隔复习） |
| 内容来源 | 内置 3 个示例课程包（约 120 句） |
| 进度存储 | 浏览器 localStorage |
| 界面语言 | 中文 UI，练习内容为英文句子 |

### 1.4 明确不做（防止跑偏）
- 不做注册登录、云同步、支付、排行榜、好友/对战。
- 不做课程编辑器、AI 拆句/翻译、音频/视频课型。
- 不做 FSRS/复习本、每日打卡。
- 不复制 Earthworm 代码；不引入其 AGPL 资源。
- 不使用外部图片/音频素材；发音用浏览器 SpeechSynthesis，音效用 WebAudio 合成。

---

## 2. 产品设计

### 2.1 页面与路由
| 路由 | 页面 | 内容 |
| --- | --- | --- |
| `/` | 首页 | 品牌 Hero、总进度、3 个课程包卡片、玩法说明 |
| `/packs/:packId` | 课程包详情 | 课程信息 + 5 个关卡路径（锁定/可玩/已通关 + 最佳评级） |
| `/practice/:packId/:levelId` | 练习页 | 全屏街机风练习场；完成后弹出结算 |
| `*` | 404 | 返回首页 |

### 2.2 首页
- 主标题：`像打游戏一样，把英文句子敲进肌肉记忆`
- 副标题：`看中文，敲英文。连击、Perfect、SSS 评级，一关只要几分钟。`
- 主 CTA：`开始第一关`（跳到第一个未通关关卡；全通关则跳第一包）
- 统计条：`已通关 X / 15`、`最高评级 S`、`累计 Perfect 单词 N`（由 localStorage 汇总）
- 课程包卡片：emoji、标题、难度、关卡数/句数、完成进度条、`继续 / 开始` 按钮。

### 2.3 课程包详情
- 顶部：返回、包名、简介、总进度。
- 关卡纵向路径：序号节点 + 关卡名 + 句数 + 状态。
- 锁定规则：第 1 关始终可用；第 N 关需要第 N-1 关有通关记录。
- 已通关显示最佳评级徽章（C/B/A/S/SS/SSS）。

### 2.4 练习页交互（核心）
布局自上而下：
1. 顶栏：返回、`课程名 / 关卡名`、句子进度 `3/8`、计时器、连击徽章（`连击 x12`）。
2. 中文提示卡：居中大字（clamp 22–30px）。
3. 提示答案行（仅点「显示答案」后出现）：灰色 ghost 英文整句。
4. 打字区：超大等宽字体（clamp 32–56px）逐词槽位。
5. 底部工具栏：`Ctrl+' 发音`、`Ctrl+; 显示答案`、`Enter 提交`、声音开关。
6. 句子完成横幅：`PERFECT! 按 Enter 下一句`（有错则为 `完成！按 Enter 下一句`）。
7. 全部句子完成 → 结算弹窗。

**逐词输入规则（逐条确定）：**
- 英文按空格切分为 token；标点保留展示，但**词尾标点不要求输入**（`me,` 只需敲 `me`）。
- 词内撇号/连字符必须输入（`don't`、`well-known`）。
- 大小写不敏感；提交正确后槽位显示标准答案原样。
- 当前词获得焦点时显示橙色下划线；敲错字符变红并抖动；错误字符保留，可 Backspace 修正。
- 空格：当前词正确 → 标记完成并进入下一词；错误 → 不前进、连击归零、错误提交数 +1。
- Backspace：只删除当前词最后一个字符；不回到已完成的词。
- Enter：整句校验。全部正确 → 进入「句子完成」态；否则连击归零、错误提交数 +1，并闪烁第一个未完成词。
- 句子完成态再按 Enter：下一句；若已是最后一句 → 结算。
- 输入焦点由一个透明 `<input>` 承接，点击打字区任意位置都会重新聚焦；禁用中文输入法 composition 干扰。
- 标点符号以弱化颜色展示，不进入输入校验。

### 2.5 连击与 Perfect
- **Perfect 单词**：该词从空到完成期间没有敲错任何字符，且本句未使用「显示答案」。
- **连击**：每完成一个 Perfect 单词 +1；出现任意错字、错误空格、错误 Enter 或显示答案 → 归零。
- 连击达到 5 / 10 / 20 时播放上升音效并放大徽章。
- 页面展示当前连击与最大连击。

### 2.6 评分与评级
统计口径（只计字符键，不计方向键）：
- `accuracy = correctChars / max(1, correctChars + wrongChars) × 100`
- `perfectRate = perfectWords / totalWords`
- `WPM = (correctChars / 5) / 分钟数`
- 计时从**首次字符输入**开始，到整关完成结束。

评级阈值（自上而下命中即止）：
| 评级 | 条件 |
| --- | --- |
| SSS | 准确率 ≥ 98% 且 perfectRate ≥ 90% |
| SS | 准确率 ≥ 96% 且 perfectRate ≥ 80% |
| S | 准确率 ≥ 93% 且 perfectRate ≥ 60% |
| A | 准确率 ≥ 90% |
| B | 准确率 ≥ 80% |
| C | 其余 |

**显示答案惩罚**：本关只要用过一次「显示答案」，评级最高只能到 **A**。

### 2.7 结算弹窗
- 大号评级字母（渐变色 + 弹跳动画）。
- 统计：准确率、WPM、最大连击、用时、Perfect 单词数（`x / 总数`）。
- `新纪录` 标记（最佳评级提升时）。
- 按钮：`再来一次`、`下一关`（存在且已解锁时）、`返回课程`。
- S 及以上撒彩带（canvas-confetti）；`prefers-reduced-motion` 时禁用动画。

### 2.8 发音、音效与快捷键
- 发音：`speechSynthesis`，`lang=en-US`，`rate=0.95`；不支持时按钮禁用。
- 音效：WebAudio 合成——按键轻响、单词完成、连击里程碑、错误低频、结算琶音；默认开启，可关闭。
- 快捷键：`Ctrl/Cmd + '` 发音；`Ctrl/Cmd + ;` 显示答案；`Enter` 提交/下一句。
- 工具栏常驻显示快捷键提示。

### 2.9 视觉方向（区别于句乐部）
- 风格：**街机 × 纸感**。浅纸色应用外壳 + 深色练习场，粗描边、硬阴影、圆角卡片。
- 色板（Tailwind v4 `@theme`）：
  - `--color-paper: #F7F2E8`
  - `--color-ink: #17181C`
  - `--color-arena: #101116`
  - `--color-flame: #FF5A1F`（主强调）
  - `--color-lime: #D8F45B`（连击/成功）
  - `--color-sky: #6EC5FF`（信息）
  - `--color-muted: #6B665C`
- 字体：标题用系统无衬线 900 字重、负字距；打字区用 `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`，不引入外部字体。
- 卡片：2px ink 描边 + `4px 4px 0` 硬阴影 + 18px 圆角。
- 练习场：深色底 + 细点阵背景 + 橙色当前词。
- 响应式：桌面优先；移动端可玩，顶部提示「电脑键盘体验更佳」。

---

## 3. 技术方案

### 3.1 版本（2026-12-04 已核实 npm 最新稳定版）
| 区域 | 依赖 | 版本 |
| --- | --- | --- |
| 包管理 | pnpm | 12.26.0（本地 Node 24.18.0 满足要求） |
| 根 | concurrently | 10.1.0 |
| 全仓 | typescript | 7.0.2 |
| Web | react / react-dom | 19.3.1 |
| Web | react-router | 8.5.3 |
| Web | vite / @vitejs/plugin-react | 8.4.1 / 6.3.1 |
| Web | tailwindcss / @tailwindcss/vite | 4.3.5 / 4.3.5 |
| Web | motion | 14.14.0 |
| Web | lucide-react | 1.87.0 |
| Web | canvas-confetti / @types/canvas-confetti | 1.9.4 / 1.9.0 |
| Web | shadcn CLI | 4.24.1 |
| Web 测试 | vitest | 5.1.2 |
| API | hono / @hono/node-server | 4.13.23 / 2.1.11 |
| API | zod | 4.6.7 |
| API | prisma / @prisma/client / @prisma/adapter-pg | 7.10.1 / 7.10.1 / 7.10.1 |
| API | dotenv / tsx | 18.0.10 / 4.23.15 |
| DB | PostgreSQL Docker 镜像 | `postgres:18-alpine` |
| 类型 | @types/react / @types/react-dom / @types/node | 19.3.3 / 19.3.0 / 26.6.11 |

说明：
- Prisma `latest` 标签当前指向 `8.0.0-rc.40`（预发布），**不采用**；使用最新稳定版 7.10.1。
- Prisma 7 要求 ESM、`prisma.config.ts`、driver adapter、显式 generator 输出目录；按 v7 规范配置。
- TypeScript 7.0.2 为当前稳定版。若 Prisma 7 生成代码在 TS7 下类型检查失败，**暂停并询问**，不擅自降级。

### 3.2 仓库结构（pnpm monorepo）
```
self-practicing/
├── package.json                 # 根脚本：dev / db:setup / test / typecheck / build
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── docker-compose.yml           # postgres:18-alpine + healthcheck + volume
├── .gitignore
├── .env.example
├── packages/
│   └── shared/
│       ├── package.json         # @typequest/shared（源码导出 TS）
│       └── src/index.ts         # 课程/评级类型 + zod schema
├── apps/
│   ├── api/
│   │   ├── prisma.config.ts
│   │   ├── prisma/schema.prisma
│   │   ├── prisma/migrations/   # 提交初始迁移
│   │   ├── prisma/seed.ts
│   │   ├── src/index.ts         # @hono/node-server 启动
│   │   ├── src/app.ts           # Hono 实例、CORS、错误处理、路由挂载
│   │   ├── src/db.ts            # PrismaClient + PrismaPg adapter
│   │   ├── src/routes/course-packs.ts
│   │   ├── src/data/course-packs.ts  # 3 个课程包数据（seed 唯一来源）
│   │   └── src/generated/prisma/     # generate 产物，gitignore
│   └── web/
│       ├── vite.config.ts       # react + tailwindcss + alias @
│       ├── components.json      # shadcn 配置
│       ├── index.html
│       ├── src/main.tsx
│       ├── src/router.tsx
│       ├── src/index.css        # Tailwind v4 @theme 设计令牌
│       ├── src/config.ts        # APP_NAME、API_BASE_URL
│       ├── src/lib/utils.ts     # cn()
│       ├── src/lib/api.ts       # fetch 封装 + useApiQuery
│       ├── src/components/ui/   # shadcn: button/dialog/progress/badge/tooltip
│       ├── src/components/      # AppShell、Logo、PackCard、RankBadge
│       ├── src/pages/           # HomePage、PackPage、PracticePage、NotFound
│       ├── src/features/progress/progress.ts
│       ├── src/features/settings/settings.ts
│       └── src/features/practice/
│           ├── engine/types.ts
│           ├── engine/tokenize.ts
│           ├── engine/session.ts
│           ├── engine/scoring.ts
│           ├── engine/*.test.ts
│           ├── components/      # PracticeHeader/PromptCard/TypingArena/WordSlot/
│           │                    # ComboBadge/PracticeToolbar/ResultDialog
│           └── hooks/           # usePracticeSession/useSpeech/useSound/useShortcuts
```

### 3.3 数据模型（Prisma 7）
```prisma
model CoursePack {
  id          String   @id
  title       String
  subtitle    String
  description String
  difficulty  String
  theme       String
  emoji       String
  sortOrder   Int
  levels      Level[]
  createdAt   DateTime @default(now())
}

model Level {
  id        String     @id
  packId    String
  pack      CoursePack @relation(fields: [packId], references: [id], onDelete: Cascade)
  title     String
  sortOrder Int
  sentences Sentence[]
  @@unique([packId, sortOrder])
}

model Sentence {
  id        String @id
  levelId   String
  level     Level  @relation(fields: [levelId], references: [id], onDelete: Cascade)
  chinese   String
  english   String
  sortOrder Int
  @@unique([levelId, sortOrder])
}
```
- ID 规则：`packId = daily-basics`；`levelId = daily-basics-l1`；`sentenceId = daily-basics-l1-s1`。
- 种子脚本在事务内 `deleteMany` 后重建（当前无用户数据），并打印包/关/句数量。

### 3.4 API 契约
| 方法 | 路径 | 返回 |
| --- | --- | --- |
| GET | `/api/health` | `{ "ok": true }` |
| GET | `/api/course-packs` | `{ "data": CoursePackSummary[] }` |
| GET | `/api/course-packs/:packId` | `{ "data": CoursePackDetail }` |

`CoursePackSummary`：`id/title/subtitle/difficulty/theme/emoji/levelCount/sentenceCount`
`CoursePackDetail`：summary 字段 + `description` + `levels: [{ id,title,sortOrder,sentences:[{ id,chinese,english,sortOrder }] }]`

错误统一：`{ "error": { "code": "NOT_FOUND" | "INTERNAL", "message": string } }`。
- Hono `cors` 仅允许 `WEB_ORIGIN`（默认 `http://localhost:5173`）。
- 端口 8787；`PORT` 可覆盖。
- 无写接口、无鉴权。

### 3.5 Prisma 7 配置要点
```ts
// apps/api/prisma.config.ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: env("DATABASE_URL") },
});
```
```prisma
generator client {
  provider               = "prisma-client"
  output                 = "../src/generated/prisma"
  runtime                = "nodejs"
  moduleFormat           = "esm"
  generatedFileExtension = "ts"
  importFileExtension    = "ts"   // 兼容 tsx 运行
}
```
`src/db.ts` 使用 `PrismaPg` adapter + `DATABASE_URL`；dev 下用 `globalThis` 缓存单例，避免 tsx watch 重复连接。

### 3.6 前端状态与本地存储
不引入 zustand / react-query；用 React 19 内置能力 + 小型模块。

**progress**（`typequest:progress:v1`）：
```ts
type LevelRecord = {
  bestRank: Rank;          // C|B|A|S|SS|SSS
  bestAccuracy: number;    // 0-100，一位小数
  bestWpm: number;
  maxCombo: number;
  attempts: number;
  lastPlayedAt: string;    // ISO
};
type ProgressState = { version: 1; levels: Record<string, LevelRecord> };
```
- `saveLevelResult(levelId, result)`：仅当评级更高或首次通关时更新最佳项；`attempts` 每次 +1。
- `isLevelUnlocked(pack, index)`：`index === 0 || !!record[levelId(index-1)]`。
- `getPackProgress(pack)`：已完成关卡数、最佳评级、Perfect 总数。

**settings**（`typequest:settings:v1`）：
```ts
{ sound: true, speakOnNewSentence: false }
```

**练习会话**：`useReducer` + 纯函数引擎；不使用全局状态。

**数据获取**：`lib/api.ts` 提供 `getJson<T>(path, signal)` 与 `useApiQuery<T>(path)`（`useEffect` + `AbortController` + loading/error/retry）；页面级状态即可。

### 3.7 游戏引擎（纯函数，可测试）
```ts
// tokenize.ts
export function tokenizeSentence(english: string): Token[];
// Token = { display: string; target: string; suffix: string } // 词尾标点放 suffix
export function normalizeWord(raw: string): string;

// session.ts
export type SessionPhase = "typing" | "sentence-correct" | "finished";
export type SessionAction =
  | { type: "TYPE_CHAR"; char: string }
  | { type: "BACKSPACE" }
  | { type: "SPACE" }
  | { type: "ENTER" }
  | { type: "REVEAL" }
  | { type: "RESET_LEVEL" };

export function createSession(sentences: Sentence[]): SessionState;
export function sessionReducer(state: SessionState, action: SessionAction): SessionState;

// scoring.ts
export function computeAccuracy(stats: SessionStats): number;
export function computeWpm(stats: SessionStats, durationMs: number): number;
export function computeRank(stats: SessionStats): Rank;
export const RANK_ORDER: Record<Rank, number>;
```
关键实现约束：
- `TYPE_CHAR` 仅在 `phase === "typing"` 生效，忽略非可打印字符。
- `startedAt` 在第一次有效字符输入时设置。
- `SPACE` 用 `normalizeWord(typed) === token.target` 判断；空词忽略。
- `REVEAL` 设置 `revealed=true`、`combo=0`、`revealCount++`，不清空输入。
- `perfectWords` 仅在 `!wordError && !revealed` 时递增。
- `finishedAt` 在 `phase → finished` 时设置。
- 所有字符串比较使用 `toLocaleLowerCase()`；不做自动纠错/模糊匹配。

### 3.8 内容数据（3 包 × 5 关 × 8 句 = 120 句）
| 包 ID | 标题 | 难度 | 主题色 | Emoji | 关卡 |
| --- | --- | --- | --- | --- | --- |
| `daily-basics` | 日常开口说 | 入门 | orange | ☕ | 初次见面 / 咖啡与点餐 / 问路与出行 / 购物与退换 / 工作闲聊 |
| `campus-exam` | 校园与考试 | 初级 | teal | 📚 | 课堂互动 / 校园生活 / 四级高频句 / 表达观点 / 写作连接句 |
| `travel-talk` | 旅行英语 | 初级 | violet | ✈️ | 机场与入境 / 酒店入住 / 城市观光 / 应急求助 / 告别返程 |

句子约束：
- 每句 4–12 个英文单词，自然口语/考试常用表达。
- 中文翻译自然，不逐字硬译。
- 覆盖逗号、句号、问号、撇号、连字符，用于训练标点与节奏；词尾标点不要求输入。
- 三包不重复句子；不使用生僻专有名词。

### 3.9 根脚本
```json
{
  "dev": "concurrently -n api,web -c yellow,cyan \"pnpm -F @typequest/api dev\" \"pnpm -F @typequest/web dev\"",
  "db:up": "docker compose up -d --wait",
  "db:down": "docker compose down",
  "db:setup": "pnpm db:up && pnpm -F @typequest/api db:generate && pnpm -F @typequest/api db:migrate && pnpm -F @typequest/api db:seed",
  "db:reset": "docker compose down -v && pnpm db:setup",
  "typecheck": "pnpm -r typecheck",
  "test": "pnpm -F @typequest/web test",
  "build": "pnpm -F @typequest/web build"
}
```
API：`dev=tsx watch src/index.ts`、`start=tsx src/index.ts`、`db:generate/db:migrate/db:seed`、`postinstall=prisma generate`、`typecheck=tsc --noEmit`。
Web：`dev=vite`、`build=tsc --noEmit && vite build`、`test=vitest run`、`typecheck=tsc --noEmit`。

### 3.10 环境变量
`apps/api/.env`（由 `.env.example` 复制）：
```
DATABASE_URL="postgresql://typequest:typequest@localhost:5432/typequest?schema=public"
PORT=8787
WEB_ORIGIN="http://localhost:5173"
```
`apps/web/.env`：
```
VITE_API_BASE_URL="http://localhost:8787"
```

---

## 4. 实施步骤

### Phase 1：脚手架与基础设施
1. 初始化根 `package.json`、`pnpm-workspace.yaml`、`tsconfig.base.json`、`.gitignore`、`.env.example`。
2. 用 `pnpm create vite@latest apps/web --template react-ts` 生成前端，升级到上表版本；接入 `@tailwindcss/vite`、路径别名 `@`、Tailwind v4 `@theme` 设计令牌。
3. 初始化 shadcn（`pnpm dlx shadcn@4.24.1 init`），添加 `button`、`dialog`、`progress`、`badge`、`tooltip`；样式变量映射到本计划色板。
4. 新建 `apps/api`（Hono）、`packages/shared`；配置 workspace 依赖与 typecheck。
5. 编写 `docker-compose.yml`（postgres:18-alpine，healthcheck，volume `pgdata`，端口 5432）。
6. 验收：`pnpm install` 成功；`pnpm dev` 能起 API 空服务与前端页面。

### Phase 2：数据库与内容 API
1. 编写 Prisma schema、`prisma.config.ts`、`db.ts`；执行 `prisma migrate dev --name init` 生成并提交迁移。
2. 编写 `src/data/course-packs.ts`（先放每包 1 关 × 2 句占位，Phase 5 补全 120 句）。
3. 编写 seed 脚本，事务重建数据。
4. 实现 Hono app、CORS、错误处理、`/api/health`、课程列表与详情接口。
5. 验收：`pnpm db:setup` 成功；`curl` 两个接口返回正确结构；未知包返回 404。

### Phase 3：游戏引擎与单元测试
1. 实现 `tokenize.ts`、`session.ts`、`scoring.ts`、`types.ts`。
2. 编写 Vitest 用例：
   - 标点剥离、撇号/连字符保留。
   - 正确输入逐词推进；错误字符计数与抖动标记。
   - 错误空格不推进且连击归零；Backspace 保错。
   - Enter 整句校验；句子完成态推进；最后一句结束。
   - 显示答案后 `perfectWords` 不增加、评级封顶 A。
   - 评级边界（98/96/93/90/80）与 WPM 计算。
3. 验收：`pnpm test` 全绿；`pnpm typecheck` 通过。

### Phase 4：页面与练习 UI
1. `AppShell`、`Logo`、`RankBadge`、`PackCard`、复用 shadcn 组件。
2. 首页：Hero、统计、课程卡片（加载骨架 + 错误重试）。
3. 课程页：关卡路径、锁定/通关状态、最佳评级。
4. 练习页：顶栏、中文提示、打字槽位、透明输入、连击徽章、工具栏、完成横幅。
5. 结算弹窗：评级、统计、新纪录、再来一次/下一关/返回、confetti。
6. 发音、音效、快捷键、设置持久化、进度持久化与解锁联动。
7. 空/错/未知关卡状态；移动端适配；`prefers-reduced-motion`。
8. 验收：浏览器完整走通第一关；刷新后进度保留；错误输入、提示答案、重开均符合规则。

### Phase 5：内容录入
1. 按 3.8 的 3 包 × 5 关 × 8 句补齐 120 句，写入 `src/data/course-packs.ts`。
2. 逐包检查：无重复、长度合规、中文自然、标点覆盖。
3. `pnpm db:seed` 重建数据，核对接口返回 3/15/120。

### Phase 6：收尾验证
1. `pnpm typecheck`、`pnpm test`、`pnpm build` 全部通过。
2. API 冒烟：health、列表、详情、404。
3. 浏览器验收（Chrome + Safari）：
   - 首页 → 课程 → 第一关 → 逐句完成 → 结算评级。
   - 故意敲错触发抖动/连击归零；显示答案后评级不超过 A。
   - 通关后解锁下一关；刷新页面进度仍在。
   - 390px 宽移动端布局不溢出。
4. 检查 `localStorage` 数据结构与版本号，确认无脏数据异常。

---

## 5. 假设与决策
1. **不复制 Earthworm 代码**，只借鉴「课程包→关卡→句子」「中文提示→逐词校验→答案提示」的产品逻辑；所有实现与视觉原创。
2. 第一版无后端用户数据，进度只在本机；关闭浏览器/清缓存会丢失，属于预期。
3. 词尾标点不要求输入，是为了降低挫败感并突出句子结构；词内撇号/连字符仍严格要求。
4. 显示答案会破坏 Perfect 与连击，且评级封顶 A，防止「看答案刷 SSS」。
5. 评级不把速度作为硬门槛，避免为了 SSS 乱敲；WPM 仅展示。
6. 发音使用系统语音，不保证所有浏览器音色一致；不支持时优雅降级。
7. 不做移动端专属练习键盘；移动端使用系统软键盘，仅保证可玩。
8. 工作名 TypeQuest 为占位，可在 `src/config.ts` 一处替换。

## 6. 验证清单（可执行）
```bash
pnpm install
pnpm db:setup
pnpm dev
# 另开终端
curl -s http://localhost:8787/api/health
curl -s http://localhost:8787/api/course-packs
curl -s http://localhost:8787/api/course-packs/daily-basics
curl -s -o /dev/null -w "%{http_code}" http://localhost:8787/api/course-packs/not-exist
pnpm typecheck
pnpm test
pnpm build
```
浏览器手工验收按 Phase 6 的 4 条执行。

## 7. 风险与待确认点
- **Prisma 7 + TypeScript 7**：Prisma 官方推荐 TS 5.9.x；如 TS7 类型检查出现阻断性问题，暂停询问是否降级 TypeScript，不擅自处理。
- **pnpm 12.26.0**：本地为 11.9.0；实施时用 corepack 激活 12.26.0，若 corepack 不可用则全局安装同版本。
- **postgres:18-alpine**：若镜像标签不可用，停下来确认替代标签（不静默改用旧版本）。
- **shadcn CLI 交互**：如 `init` 在非交互环境阻塞，按 shadcn 官方 Vite + Tailwind v4 手动落盘 `components.json` 与所需组件源码，不引入额外 UI 库。
