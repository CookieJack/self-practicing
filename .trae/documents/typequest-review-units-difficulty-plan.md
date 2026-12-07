# TypeQuest：错词本 · 单元扩充 · 等级难度 实施计划

## 1. 目标与已确认决策

本轮新增三组能力：

1. **易错单词复习**：练习中打错过的单词自动进入「错词本」，支持错词列表、发音、逐词拼写复习、单条移除、清空。
2. **每个练习增加小单元**：每关句子从 **8 句扩展到 12 句**，每包仍为 5 关；总句数从 120 句增加到 **180 句**。
3. **增加等级难度**：每关增加明确的难度标签，按 **Lv.1 → Lv.5** 递进；新增句子按难度逐级增加长度与语法复杂度。

已确认取舍：

| 决策 | 选择 |
| --- | --- |
| 错词复习形态 | 错词本 + 拼写复习 |
| 单元扩充方式 | 每关 8 → 12 句（不新增关卡数量） |
| 难度体系 | 包内关卡难度递进（不新增同关多难度选择） |
| 数据存储 | 错词本与进度一样存本地 localStorage，不做账号/云同步 |
| 复习调度 | 按累计错误次数排序复习，不做 FSRS/间隔重复 |

---

## 2. 现状分析

### 2.1 课程与关卡
- 课程数据在 [course-packs.ts](file:///Users/jackwu/Documents/self-practicing/apps/api/src/data/course-packs.ts)：3 个课程包 × 5 关 × 8 句 = 120 句。
- `SeedLevel` 只有 `id/title/sentences`，没有关卡难度字段。
- `Level` Prisma 模型只有 `title/sortOrder`；API 详情返回 `id/title/sortOrder/sentences`。
- 每句已有 `chinese/english/grammar`，其中 `grammar` 内含 `parts/tip/syntax`（逐词词性）。
- `grammar.ts` 与 `syntax.ts` 已覆盖 120 句；seed 会校验缺漏。
- 新增 60 句必须同时补齐 `grammar.ts` 和 `syntax.ts`，否则 seed 会失败。

### 2.2 易错词来源
- `SessionWord` 已有 `errorCount` 与 `hadError`，见 [types.ts](file:///Users/jackwu/Documents/self-practicing/apps/web/src/features/practice/engine/types.ts)。
- 错误字符、错误空格都会累加 `errorCount`，见 [session.ts](file:///Users/jackwu/Documents/self-practicing/apps/web/src/features/practice/engine/session.ts)。
- 但 `errorCount` 只存在于单次练习会话；句子完成/关卡结束后没有持久化，错词本需要新增存储层。

### 2.3 进度与页面
- 进度使用 `typequest:progress:v1`，按 `levelId` 记录最佳评级/准确率/WPM 等，见 [progress.ts](file:///Users/jackwu/Documents/self-practicing/apps/web/src/features/progress/progress.ts)。
- 路由只有 `/`、`/packs/:packId`、`/practice/:packId/:levelId`、404，见 [router.tsx](file:///Users/jackwu/Documents/self-practicing/apps/web/src/router.tsx)。
- `AppShell` 目前只有「课程」入口；首页没有错词本入口。
- 练习页 `PracticeRunner` 直接使用 `level.sentences` 创建会话；句子完成后已有语法结构卡。
- 计分/进度按句子数量自动计算，扩展至 12 句无需改评分逻辑。

### 2.4 文案与展示
- 首页 Hero 写死「每关八句」，样例卡写死 `03 / 08` 与 8 个小刻度。
- 课程页关卡卡写死「每关 8 句」（部分由数据驱动）。
- 首页课程总数由 API 动态计算，扩到 180 句后会自动更新；但静态文案需同步改。

---

## 3. 方案设计

### 3.1 易错单词复习

#### 3.1.1 错词存储
新增 `apps/web/src/features/review/mistakes.ts`：

```ts
const STORAGE_KEY = "typequest:mistakes:v1";
const MAX_RECORDS = 300;

export interface MistakeWordRecord {
  word: string;          // 归一化词形，作为 key，如 "i'm"
  display: string;       // 展示原词，如 "I'm"
  wrongCount: number;    // 累计错误次数
  lastMistakeAt: string; // ISO
  packId: string;
  levelId: string;
  sentenceId: string;
  chinese: string;       // 例句中文
  english: string;       // 例句英文
}

interface MistakeState {
  version: 1;
  words: Record<string, MistakeWordRecord>;
}
```

- 读取/写入都做 try/catch；解析失败回退空状态。
- `recordMistakes({ packId, levelId, sentence, words })`：
  - 只处理 `errorCount > 0` 的 `SessionWord`；
  - key 使用 `word.token.target`；
  - `wrongCount += errorCount`；
  - 更新 `display/lastMistakeAt/来源例句`；
  - 超过 300 条时按 `lastMistakeAt` 淘汰最旧记录。
- 其他 API：
  - `getMistakes(): MistakeWordRecord[]`，按 `wrongCount` 降序、`lastMistakeAt` 降序；
  - `getMistakeCount(): number`；
  - `removeMistake(word)`；
  - `clearMistakes()`。
- 纯函数 `mergeMistakeRecord`、`sortMistakes`、`buildCloze` 独立导出，便于单元测试。

#### 3.1.2 记录时机
- 在 `PracticePage` 中新增 effect：
  - 当 `state.phase === "sentence-correct"` 时，调用 `recordMistakes`；
  - 用 `recordedMistakeSentenceRef` 按 `currentSentence.id` 去重，避免 StrictMode 重复写入；
  - `handleRetry` 时清空该 ref，使重练可以再次记录；
  - 如果句子全部一次敲对（所有 `errorCount === 0`），不写入。
- 记录定义：**本次句子完成时，该词累计错误次数 > 0 即进入错词本**；错误次数取 `SessionWord.errorCount`。
- 不记录「显示答案」本身，因为它不增加 `errorCount`。

#### 3.1.3 入口
1. **AppShell 顶部导航**：在「课程」旁增加「错词本」链接，带数量徽章；数量来自 `getMistakeCount()`。AppShell 在路由切换时重新渲染，数量会刷新。
2. **首页错词横幅**：放在首页深色记分牌与课程区之间：
   - 有错词：显示「错词本 · N 个易错词」+ 前 3 个词 + `去复习` CTA；
   - 无错词：显示「还没有错词，练一关就会自动收集」+ `去练习`。
3. **课程页/练习页**不新增独立入口，统一走顶部导航，避免页面拥挤。

#### 3.1.4 错词本页面 `/review`
- 使用 `AppShell`（纸感浅色）。
- 顶部：返回首页、标题「错词本」、总词数/累计错误次数。
- `开始拼写复习` 主按钮（错词数 > 0 可用）。
- 错词列表按累计错误次数排序，每条包含：
  - 单词、错误次数徽章；
  - 来源例句（英文，目标词高亮）+ 中文；
  - `发音` 按钮（复用 `useSpeech`，读单词）；
  - `移除` 按钮。
- 空状态：说明错词会在练习中自动收集，并提供「去练习」。
- 底部/顶部提供「清空错词本」，采用二次确认（按钮变为「确认清空？」），不引入额外 Dialog。
- 每次移除/清空后同步更新本地 state 和 `getMistakeCount()`。

#### 3.1.5 拼写复习页 `/review/play`
- 独立深色练习界面，风格对齐练习页，但不显示课程/关卡信息。
- 数据：读取 `getMistakes()`；为空时显示空状态并返回 `/review`。
- 顺序：按 `wrongCount` 降序（高错误优先），不做随机。
- 单题卡：
  - 中文例句；
  - 英文例句 cloze：把目标词替换为 `____`（大小写不敏感，替换第一处；找不到时仍显示整句）；
  - 普通输入框 + `提交`；
  - `发音`（读目标词，作为提示）、`显示答案`。
- 提交逻辑：
  - 用 `normalizeWord(input) === normalizeWord(record.display)` 判断；
  - 正确：显示正确拼写与例句，`Enter` 进入下一题；
  - 错误：抖动/红色提示，累计 attempts；第 3 次错误自动显示答案；
  - 显示答案后按 Enter 进入下一题。
- 结束页：正确数 / 总数、`再练一遍`、`返回错词本`。
- 不在复习中自动移除单词；掌握情况由用户在错词本手动移除。

#### 3.1.6 测试
- `mistakes.test.ts`：
  - `mergeMistakeRecord` 累加错误次数、保留/更新例句；
  - `sortMistakes` 按错误次数与时间排序；
  - `buildCloze` 正确处理 `I'm`、标点、大小写；
  - 超过上限时淘汰最旧记录。

---

### 3.2 每关 8 → 12 句

#### 3.2.1 数据扩充
- 每个关卡在现有 8 句后追加 4 句，ID 为 `s9`–`s12`；现有 ID 不改，避免影响错词/语法数据。
- 总句数：15 关 × 12 句 = 180 句；每包 60 句。
- 保持 5 关/包、难度递进、主题不变。

#### 3.2.2 新增内容方向
每个关卡新增 4 句，建议方向：

| 课程包 | 关卡 | 新增 4 句方向 |
| --- | --- | --- |
| 日常开口说 | L1 初次见面 | 来自哪里 / 居住时间 / 城市印象 / 告别 |
| 日常开口说 | L2 咖啡与点餐 | 少冰 / 打包 / 推荐菜品 / 结账 |
| 日常开口说 | L3 问路与出行 | 地铁换乘 / 打车 / 步行距离 / 确认方向 |
| 日常开口说 | L4 购物与退换 | 尺码颜色 / 退换政策 / 折扣 / 礼物包装 |
| 日常开口说 | L5 工作闲聊 | 会议改期 / 文件反馈 / 午餐邀请 / 周末计划 |
| 校园与考试 | L1 课堂互动 | 请求重复 / 作业要求 / 小组分工 / 考试范围 |
| 校园与考试 | L2 校园生活 | 社团报名 / 图书馆借阅 / 宿舍报修 / 校园活动 |
| 校园与考试 | L3 四级高频句 | 原因 / 措施 / 对比 / 数据表达 |
| 校园与考试 | L4 表达观点 | 同意 / 反对 / 让步 / 举例 |
| 校园与考试 | L5 写作连接句 | 转折 / 因果 / 递进 / 结论 |
| 旅行英语 | L1 机场与入境 | 行李托运 / 登机口变更 / 转机 / 入境目的 |
| 旅行英语 | L2 酒店入住 | 房型升级 / 早餐时间 / 网络问题 / 退房寄存 |
| 旅行英语 | L3 城市观光 | 门票 / 导览 / 交通卡 / 拍照 |
| 旅行英语 | L4 应急求助 | 报警 / 医院 / 过敏 / 丢失证件 |
| 旅行英语 | L5 告别返程 | 感谢 / 邀请 / 合影 / 返程计划 |

约束：
- 每句 5–12 个英文单词；同一关新增句子应比该关原有句子略长或语法更复杂。
- 中文自然，不复用已有句子。
- 覆盖逗号、问号、撇号、连字符等标点类型。
- 新句子追加到关卡末尾，按数组顺序生成 `sortOrder`，不改已有句子的顺序。

#### 3.2.3 语法与词性数据
- 新增 60 条 `grammar.ts` 标注：`pattern/parts/tip`，角色沿用 subject/predicate/object/attributive/adverbial/predicative/complement/auxiliary/connector/other。
- `syntax.ts` 重新生成全部 180 句的逐词词性数据：
  - 使用仅作为开发工具的 spaCy `en_core_web_sm`（临时 venv，不作为项目运行依赖）；
  - 对 `Lily/how/where/turn/leaves/cost` 等已知误标保留现有 override 规则；
  - 输出仍为静态 `syntax.ts`。
- seed 增加/保留校验：180 句必须有 grammar 和 syntax，缺失直接失败。

#### 3.2.4 文案与展示更新
- 首页 Hero：「每关八句」→「每关十二句」。
- 首页样例卡：`03 / 08` → `03 / 12`，8 个刻度改为 12 个。
- 课程总数文案由 API 动态计算为 180；静态「120 句 / 40 句」处全部替换。
- 课程页每关句子数由 `level.sentences.length` 动态显示；无需写死。
- 首页/课程页的「3 个课程包，15 关，120 句」等静态描述同步改。
- 进度条、结算统计、练习句子计数继续按 `level.sentences.length` 自动工作。

---

### 3.3 等级难度递进

#### 3.3.1 数据模型
- Prisma `Level` 增加：
```prisma
difficulty String @default("入门")
```
- 新迁移：`add_level_difficulty`。
- `packages/shared` 的 `levelSchema` 增加 `difficulty: z.string()`。
- `SeedLevel` 增加 `difficulty: string`。
- API 详情返回 `difficulty`。
- 现有 15 个关卡补难度值；level ID 不变，进度/错词数据兼容。

#### 3.3.2 难度映射
| 课程包 | Lv.1 | Lv.2 | Lv.3 | Lv.4 | Lv.5 |
| --- | --- | --- | --- | --- | --- |
| 日常开口说 | 入门 | 入门 | 初级 | 初级 | 进阶 |
| 校园与考试 | 初级 | 初级 | 中级 | 中级 | 进阶 |
| 旅行英语 | 初级 | 初级 | 中级 | 中级 | 进阶 |

- 新增 4 句/关时按该关难度控制长度与语法复杂度：
  - 入门：5–8 词，单句为主；
  - 初级：6–10 词，加入状语/定语；
  - 中级：8–12 词，允许从句、被动、完成时；
  - 进阶：9–12 词，加入从句、连接词或复杂谓语。

#### 3.3.3 UI 展示
- 课程页关卡卡：
  - `LEVEL 01` 改为 `Lv.1 · 入门`（或保留 LEVEL 编号并增加难度徽章）；
  - 锁定/已完成/下一关状态不变；
  - 左栏课程卡增加「难度递进：入门 → 进阶」一行。
- 练习页顶栏：
  - 关卡标题下增加 `Lv.{levelIndex+1} · {level.difficulty}`；
  - 结算弹窗 `levelTitle` 同步带 `Lv.`。
- 首页课程卡：
  - 保留课程包难度徽章；可在封面底部增加 `Lv.1–5` 小标签（可选，不改 API 结构）。
- 继续按顺序解锁：第 N 关需要第 N-1 关有记录；难度不改变解锁规则。

---

## 4. 逐文件改动清单

### 数据与 API
- [course-packs.ts](file:///Users/jackwu/Documents/self-practicing/apps/api/src/data/course-packs.ts)：
  - `SeedLevel` 增加 `difficulty`；
  - 15 个关卡补难度值；
  - 每关追加 4 句，共 60 句。
- [grammar.ts](file:///Users/jackwu/Documents/self-practicing/apps/api/src/data/grammar.ts)：
  - 新增 60 条语法标注。
- [syntax.ts](file:///Users/jackwu/Documents/self-practicing/apps/api/src/data/syntax.ts)：
  - 重新生成 180 句词性数据；保留 override。
- [schema.prisma](file:///Users/jackwu/Documents/self-practicing/apps/api/prisma/schema.prisma)：
  - `Level.difficulty String @default("入门")`。
- 新迁移：`add_level_difficulty`。
- [seed.ts](file:///Users/jackwu/Documents/self-practicing/apps/api/prisma/seed.ts)：
  - 写入 `difficulty`；
  - 校验 180 句 grammar/syntax 全覆盖。
- [packages/shared/src/index.ts](file:///Users/jackwu/Documents/self-practicing/packages/shared/src/index.ts)：
  - `levelSchema` 增加 `difficulty`。
- [course-packs route](file:///Users/jackwu/Documents/self-practicing/apps/api/src/routes/course-packs.ts)：
  - 详情返回 `difficulty`。

### 错词本
- 新增 `apps/web/src/features/review/mistakes.ts`：存储、合并、排序、cloze、移除/清空。
- 新增 `apps/web/src/features/review/mistakes.test.ts`：纯函数测试。
- 新增 `apps/web/src/pages/ReviewPage.tsx`：错词本列表。
- 新增 `apps/web/src/pages/ReviewPlayPage.tsx`：拼写复习会话。
- 新增 `apps/web/src/features/review/components/`（如需拆分卡片/会话组件）。
- [router.tsx](file:///Users/jackwu/Documents/self-practicing/apps/web/src/router.tsx)：新增 `/review`、`/review/play`。
- [AppShell.tsx](file:///Users/jackwu/Documents/self-practicing/apps/web/src/components/AppShell.tsx)：顶部「错词本」入口 + 数量。
- [HomePage.tsx](file:///Users/jackwu/Documents/self-practicing/apps/web/src/pages/HomePage.tsx)：首页错词横幅、12 句文案/刻度。
- [PracticePage.tsx](file:///Users/jackwu/Documents/self-practicing/apps/web/src/pages/PracticePage.tsx)：句子完成时记录错词；关卡难度显示。
- [PackPage.tsx](file:///Users/jackwu/Documents/self-practicing/apps/web/src/pages/PackPage.tsx)：关卡难度徽章、难度递进展示。
- [PackCard.tsx](file:///Users/jackwu/Documents/self-practicing/apps/web/src/components/PackCard.tsx)：如需显示 Lv.1–5 标签。

---

## 5. 假设与决策

1. 错词本只统计 **本次练习句子完成时 `errorCount > 0`** 的词；一次敲对不算错词。
2. 错词本按累计错误次数排序，不做 FSRS/间隔重复；手动移除/清空即可。
3. 拼写复习使用「中文例句 + 英文挖空」形式，不新增单词释义数据。
4. 复习页的「发音」是手动按钮，不自动播放，避免直接泄露拼写答案。
5. 每关扩到 12 句，不新增关卡数量；总关卡仍 15。
6. 难度为关卡级标签 + 内容递进，不新增每关多难度选择器。
7. 现有句子 ID、关卡 ID 不变；新句子 ID 只用 `s9`–`s12`，保护已有进度与错词数据。
8. spaCy 仅作为一次性数据生成工具，不加入项目运行依赖。
9. 错词本、进度均只存 localStorage，不做账号/云同步。

---

## 6. 验证清单

### 数据
```bash
pnpm -F @typequest/api exec prisma migrate dev --name add_level_difficulty
pnpm -F @typequest/api db:generate
pnpm -F @typequest/api db:seed
```
- 3 包 / 15 关 / 180 句；
- 每关 12 句；
- 180 句均有 grammar 与 syntax；
- 15 关均有 difficulty。

### 静态检查
```bash
pnpm typecheck
pnpm test
pnpm build
```
- 现有 26 个测试 + 新增错词纯函数测试全部通过。

### 浏览器验收
1. 首页：错词本入口/横幅显示数量；课程总句数为 180；Hero 样例为 12 句进度。
2. 课程页：Lv.1–Lv.5 难度标签正确；每关显示 12 句；难度递进文案正确。
3. 练习页：故意打错 2–3 个词并完成句子；返回首页，错词本数量增加；错词例句正确。
4. 错词本：排序、发音、移除、清空、空状态正常。
5. 拼写复习：cloze 正确、输入正确/错误反馈、3 次错误显示答案、结束统计、再练一遍正常。
6. 移动端 390px：错词本、复习页、练习页无横向溢出。
7. 原有功能回归：关卡解锁、评级、结算、语法卡、自动发音、按钮不抢焦点均正常。
