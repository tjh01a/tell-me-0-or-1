# 告诉我！！！0还是1 (Tell Me!!! 0 or 1)

<p align="center">
  <img src="https://img.shields.io/badge/防AI瞎猜乱改-3行大白话对齐-orange" alt="防AI瞎猜乱改" />
  <img src="https://img.shields.io/badge/极简拍板-回1开工_%7C_回0取消-brightgreen" alt="回1开工回0取消" />
  <img src="https://img.shields.io/badge/日常闲聊-零打扰-blue" alt="日常闲聊零打扰" />
  <img src="https://img.shields.io/badge/双模式-许愿模式_%7C_程序员模式-purple" alt="双模式" />
</p>

<p align="center">
  <strong>面向许愿式编程 Agent 的轻量双模式确认门 Skill · 少猜错，少返工，省 Token</strong><br>
  <strong>A lightweight dual-mode confirmation gate skill for vibe-coding agents — less guesswork, less rework, fewer wasted tokens.</strong>
</p>

<p align="center">
  <a href="#中文说明">中文说明</a> · <a href="#english">English</a>
</p>

---

## 中文说明

### 这是什么？

用 AI 做“许愿式编程”时，最怕两件事：
1. **需求说得比较散，AI 靠脑补直接开干** —— 猜偏一次就是一大堆废代码 + 几轮返工，费时间又烧 Token。
2. **管得太死，问句闲话都要先审批** —— 聊个天、改个错别字都要来回确认，烦到想关掉。

**`告诉我！！！0还是1`（`tell-me-0-or-1`）** 就是夹在中间的一道轻量确认门：
- **日常聊天、问问题、明确小改**：完全零打扰，AI 直接回答或直接做。
- **需求模糊、新功能、多文件大改、删除/覆盖类高危操作**：AI 先停一下，用 **3–5 行大白话**复述目标、做法和它自己补全的默认处理。
- **你只需要拍板**：回 **`1`** 开工，回 **`0`** 取消，有补充或修改直接说！

### 核心亮点

- **开箱即用，默认许愿模式**：新对话自动开启，无需开场选模式；小白也能一眼看懂 AI 到底有没有理解对。
- **双模式随时切换**：支持 **许愿模式（`wish`）** 与 **程序员模式（`dev`）**，从口语许愿到严谨工程无缝覆盖。
- **明牌防脑补，极致省 Token**：确认前只做最小限度的只读查看，不先扫全库烧 Token；把 AI 猜的地方直接摊开给你看。
- **纯对话状态，无侵入**：不生成垃圾状态文件、不依赖外部插件。
- **兼容极简/Caveman 风格与 `/plan`**：发确认复述时自动说清楚人话，一旦你回 `1` 立刻完全切回 caveman 风格；刚对齐完 `/plan` 或 `grill-me` 直接放行不重复问。

### 效果示例

**许愿模式（默认，中文零散需求）：**

> **用户**：帮我加个一键导出功能，之前列表太乱了顺便整一下，看着清爽点就行。

```text
- 目标：给当前页面加一键导出，并把列表排版整理清爽。
- 要做的事：
  - 顶部加“一键导出”按钮，点击下载当前筛选后的列表。
  - 列表按时间倒序排列，统一列宽并折叠过长文字。
- 我按这样处理：默认导出 CSV（Excel 可直接打开）；不改原有字段。
回复 1/ok 执行，0/取消 放弃，有补充/修改直接说。
```

> **用户**：`1`（直接开工） / `导出格式改成 Excel 的 xlsx`（小补充，直接按修改后开工） / `0`（直接取消）

### 双模式对比

| 维度 | `wish` 许愿模式（默认） | `dev` 程序员模式 |
| :--- | :--- | :--- |
| **适用人群/场景** | 非程序员、许愿式编程、模糊想法 | 严谨开发、多模块与架构改造 |
| **表达方式** | 大白话，只讲做完后能看到/用到的效果 | 简洁工程语言，可含模块、接口与验证方式 |
| **多文件拦截线** | 跨多文件的大改动才拦（配套小改可放行） | 改动 **2 个及以上文件**即拦截 |
| **确认前摸底** | 极简只读，够理解意图就停（省 Token） | 定向查看相关代码与项目约定 |
| **AI 猜测处理** | 强制把脑补的细节列在 `我按这样处理` | 仅在有真实不确定项时列出默认处理 |

### 常用口令速查

| 你想做什么 | 直接发这句（中英文均可） |
| :--- | :--- |
| **确认开工** | `1` / `ok` / `好` / `对` / `可以` / `执行` |
| **放弃取消** | `0` / `取消` / `算了` |
| **补充或修改** | 直接打字说（小改直接执行；大改重新复述一次再等你拍板） |
| **仅本次跳过确认** | 在需求里加上 `直接做` / `不用确认` / `跳过确认` |
| **切换程序员模式** | `切换程序员模式` / `切换开发模式` / `dev mode` |
| **切回许愿模式** | `切换许愿模式` / `许愿模式` / `wish mode` |
| **关闭 / 开启确认门** | `关闭确认模式` / `开启确认模式`（仅对当前对话生效） |

> 提示：如果 AI 发完确认方案后你觉得太专业或不够细，直接发 `切换许愿模式` 或 `切换程序员模式`，它不会直接开工，而是按新模式重新讲一遍等你回 `1` 或 `0`。

### 安装方法

1. **下载安装包导入（最简单）**
   前往右侧 [Releases](https://github.com/tjh01a/tell-me-0-or-1/releases) 下载 `tell-me-0-or-1.zip` 或 `tell-me-0-or-1.skill`，解压放到你的 AI 工具 Skills 目录（如 `.codex/skills/`、`.claude/skills/`）或直接通过客户端导入。

2. **使用 Git 克隆**
   ```bash
   git clone https://github.com/tjh01a/tell-me-0-or-1.git ~/.codex/skills/tell-me-0-or-1
   ```
   *(如果使用其他支持 Agent Skills 的工具，将目标路径换成对应工具的 `skills/` 目录即可。)*

3. **使用 Skills CLI 安装**
   ```bash
   npx skills add tjh01a/tell-me-0-or-1
   ```

---

## English

### What is this?

Vibe-coding with AI agents usually breaks in one of two ways:
1. **Your prompt is casual or incomplete, so the agent guesses and charges ahead** — one wrong guess means messy code, multiple rework loops, and burned tokens.
2. **You add a strict approval rule, and now even small talk gets blocked** — unbearable friction.

**`Tell Me!!! 0 or 1` (`tell-me-0-or-1`)** is a lightweight, dual-mode confirmation gate that sits right in the sweet spot:
- **Casual chat, Q&A, advice, and clear small local edits**: zero interruption — handled directly.
- **Vague wishes, new features/modules, broad/multi-file edits, or destructive actions**: the agent pauses and gives a **3–5 line plain recap** of the goal, plan, and any assumptions it had to fill in.
- **You make the call**: reply **`1`** to run, **`0`** to cancel, or tell it what to tweak!

### Key Highlights

- **Zero setup, Wish mode by default**: active automatically in every new conversation; designed so non-programmers can verify intent at a glance.
- **Dual modes on demand**: switch anytime between **Wish mode (`wish`)** for vibe-coding and **Dev mode (`dev`)** for strict engineering control.
- **Transparent guesses & token-saving**: minimal read-only inspection before confirmation (no blind full-repo scans) and every assumption is surfaced upfront.
- **Stateless conversation protocol**: no stray state files, no extra tools required.
- **Plays nicely with caveman/terse modes & `/plan`**: temporarily speaks clearly during the confirmation recap, then snaps right back to full terse/caveman mode the instant you reply `1`. Skips redundant gates right after `/plan` or `grill-me`.

### Example

**`dev` mode (new module / multi-file change):**

> **User**: Add a new billing module with invoice models, tax calculation, and tests.

```text
- Goal: Add a billing module that calculates tax for invoices.
- Plan:
  - Add invoice models and tax calculation logic following existing conventions.
  - Add focused tests and verify the module.
- Defaults: No new third-party dependencies.
Reply 1/ok to run, 0/cancel to stop, or tell me what to add/change.
```

> **User**: `1` (runs immediately) / `Use Decimal instead of float` (small tweak — applies and runs) / `0` (cancels cleanly)

### Dual Modes

| Dimension | `wish` Mode (Default) | `dev` Mode |
| :--- | :--- | :--- |
| **Best for** | Vibe-coding, non-programmers, rough ideas | Structured engineering, architecture changes |
| **Tone** | Plain human language focused on visible outcomes | Concise engineering scope & verification |
| **Multi-file threshold** | Broad/non-trivial changes (small coupled edits skip) | Strict: **2 or more files** always gated |
| **Pre-check depth** | Minimal read-only check to save tokens | Focused inspection of related files & conventions |
| **Assumptions** | Always exposes every guess under `Defaults` | Shown only when real defaults/uncertainties exist |

### Command Cheat Sheet

| Action | Say this (English or Chinese) |
| :--- | :--- |
| **Run it** | `1` / `ok` / `yes` / `go ahead` / `proceed` / `do it` |
| **Cancel** | `0` / `cancel` / `never mind` |
| **Tweak / add** | Just say it (small tweaks run directly; big changes trigger a fresh recap) |
| **Skip once** | Include `just do it` / `skip confirmation` / `no need to confirm` |
| **Switch to Dev mode** | `dev mode` / `developer mode` / `切换程序员模式` |
| **Switch to Wish mode** | `wish mode` / `vibe mode` / `切换许愿模式` |
| **Toggle gate off / on** | `disable confirmation mode` / `enable confirmation mode` (per conversation) |

### Installation

1. **Download from Releases**
   Grab `tell-me-0-or-1.zip` or `tell-me-0-or-1.skill` from [Releases](https://github.com/tjh01a/tell-me-0-or-1/releases) and place the extracted folder into your agent's skills directory (e.g. `.codex/skills/`, `.claude/skills/`), or import the `.skill` package directly.

2. **Clone with Git**
   ```bash
   git clone https://github.com/tjh01a/tell-me-0-or-1.git ~/.codex/skills/tell-me-0-or-1
   ```

3. **Install via Skills CLI**
   ```bash
   npx skills add tjh01a/tell-me-0-or-1
   ```

---

## License

MIT License. See [LICENSE](./LICENSE) for details.