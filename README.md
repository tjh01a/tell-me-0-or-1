# 告诉我！！！0还是1 (Tell Me!!! 0 or 1)

<p align="center">
  <img src="https://img.shields.io/badge/防AI瞎猜乱改-3行大白话对齐-orange" alt="防AI瞎猜乱改" />
  <img src="https://img.shields.io/badge/极简拍板-回1开工_%7C_回0取消-brightgreen" alt="回1开工回0取消" />
  <img src="https://img.shields.io/badge/三档模式-wish_%7C_dev_%7C_strict-purple" alt="三档模式" />
  <img src="https://img.shields.io/badge/防漂移引擎-Claude_Plugin_%2B_Hooks-blue" alt="防漂移引擎" />
  <img src="https://img.shields.io/badge/日常闲聊-零打扰-teal" alt="日常闲聊零打扰" />
</p>

<p align="center">
  <strong>给 AI 编程 Agent 装一道轻量“拍板门”：日常闲聊零打扰，复杂/模糊/高危任务先用 3–5 行大白话对齐，回 1 开工、回 0 取消。</strong><br>
  <strong>A lightweight confirmation gate skill & plugin for coding agents — 3–5 line plain recap before guesswork or risky edits, reply 1 to run / 0 to cancel, zero friction for chat.</strong>
</p>

<p align="center">
  <a href="#中文说明">中文说明</a> · <a href="#english">English</a>
</p>

---

## 中文说明

### 为什么需要它？

用 AI 写代码、做“许愿式编程（Vibe Coding）”时，几乎每个人都会踩中这 **3 个坑**：

1. **需求说得比较口语，AI 靠脑补直接开干（疯狂返工 + 烧 Token）**
   你只是随口提了一句想法，AI 不会停下来确认，直接按自己的猜测扫全库、装依赖、一口气改七八个文件。只要猜偏一个细节，就要回滚代码、反复解释、返工三四轮，时间全耗在擦屁股上，Token 也白烧一大截。
2. **高危操作“手太快”，出事难挽回**
   涉及删文件、覆盖旧代码、重置 Git 历史或操作数据库时，AI 理解错一句话就可能直接跑 `rm -rf`、`git reset --hard`、`DROP TABLE`，轻则丢半天进度，重则直接丢数据。
3. **规则写得太死，问句闲话都要审批（烦到直接卸载）**
   很多人试过在系统提示词里写“做任何事之前都要先问我”，结果聊个天、问个报错、改个错别字都要先点确认，节奏全被打断，用两天就关掉了。

**`告诉我！！！0还是1`（`tell-me-0-or-1`）** 就是专门卡在中间的轻量确认门：
- **日常闲聊、技术问答、明确小改**：完全零打扰，AI 直接回答或直接动手，绝不多废话。
- **模糊需求、新功能、多文件改动、高危操作**：AI 先停下来做最小限度的只读查看，用 **3–5 行大白话**摊开「目标是什么、准备怎么改、它自己补全了哪些默认处理」。
- **10 秒极简拍板**：你觉得没问题就回 **`1`** 立刻开工；不想做就回 **`0`** 干净取消；有小改动直接说一句（比如“改成导出 xlsx”），AI 直接按新要求开工，不重复啰嗦。

#### 实际体验对比（没有 vs 有）

| 没有 `tell-me-0-or-1` | 装了 `tell-me-0-or-1` |
| :--- | :--- |
| 你说：“加个一键导出，列表顺便整清爽点” | 你说：“加个一键导出，列表顺便整清爽点” |
| AI 直接开干：扫全库 + 装了 2 个新依赖 + 改了 7 个文件 + 把导出做成 PDF + 顺手删了旧列 | AI 先停 3 秒，只读摸底后发 **4 行大白话**：目标、2 条做法、默认导 CSV |
| 你崩溃：“我要 Excel 啊！旧字段怎么没了！” → 回滚 + 3 轮返工，白烧几万 Token | 你回一句 `改成 xlsx`（小改直接开工）或回 **`1`** → **一次做对，零返工** |

#### 真实对话效果

> **用户**：帮我加个一键导出功能，之前列表太乱了顺便整一下，看着清爽点就行。

```text
- 目标：给当前页面加一键导出，并把列表排版整理清爽。
- 要做的事：
  - 顶部加“一键导出”按钮，点击下载当前筛选后的列表。
  - 列表按时间倒序排列，统一列宽并折叠过长文字。
- 我按这样处理：默认导出 CSV（Excel 可直接打开）；不改原有字段。
回复 1/ok 执行，0/取消 放弃，有补充/修改直接说。
```

> **你只需要回**：`1`（立即开工） / `改成导出 xlsx`（直接按修改后开工） / `0`（直接取消）

### 核心亮点

- **开箱即用，零打扰边界**：闲聊、问答、明确小改（如改错别字/单行小 Bug）直接做；只有需求模糊、新功能、多文件改动或高危删除/覆盖时才拦截。
- **三档模式随时切**：
  - `wish`（默认·许愿模式）：大白话对齐，明牌列出 AI 脑补的默认处理，确认前极简只读省 Token。
  - `dev`（程序员模式）：工程视角，改动 **2 个及以上文件**即拦截，写清范围与验证。
  - `strict`（严格模式）：所有写文件与状态变更命令都必须先确认。
- **内置防漂移引擎 + 可选物理硬拦截（Claude Code Plugin）**：
  - `SessionStart` + `UserPromptSubmit` Hooks 自动保活当前门禁与模式，长对话绝不“聊着聊着忘了规矩”。
  - `PreToolUse` 硬门禁（默认仅拦 `rm -rf`、`git reset --hard`、`DROP TABLE` 等高危命令；`strict` 模式下拦所有写操作），**没回 `1` 之前从代码层直接拦住，不止靠 AI 自觉**。
- **全工具兼容**：既支持 Claude Code 插件市场一键装（带 Hooks），也支持全平台一键安装脚本覆盖中美 16 款常用 AI 工具，并提供 Cursor / Antigravity / Codex 等常驻规则预设（[`presets/`](./presets)）。
- **兼容精简输出风格**：发确认复述时自动切换为清晰完整的大白话，避免信息压缩导致误读；你确认后立即恢复原有的回复风格。

### 三档模式对比

| 模式 | 适用场景 | 表达方式 | 多文件/拦截红线 | 物理硬门禁（Hooks） |
| :--- | :--- | :--- | :--- | :--- |
| **`wish`** *(默认)* | Vibe Coding、小白、零散口语需求 | 纯大白话，无代码术语，强制明牌列猜测 | 模糊需求、新功能、较大多文件改动、高危操作 | 仅硬拦高危命令（小改零摩擦） |
| **`dev`** | 严谨工程开发、重构、多模块协作 | 简洁工程范围 + 验证/测试计划 | 改动 **2 个及以上文件**、新模块、架构变更、高危操作 | 仅硬拦高危命令 |
| **`strict`** | 敏感仓库、生产配置、高度保守场景 | 明确目标文件与命令 | **所有**写文件/改文件/非只读命令 | 硬拦全部写入与非只读命令 |

### 常用指令速查

| 你想做什么 | 斜杠指令（推荐） | 自然语言口令（中英文均可） |
| :--- | :--- | :--- |
| **确认开工** | — | `1` / `ok` / `好` / `对` / `可以` / `执行` |
| **放弃取消** | — | `0` / `取消` / `算了` / `cancel` |
| **补充或修改** | — | 直接打字说（小改直接开工；大改重新 3–5 行复述再等你拍板） |
| **仅本次跳过** | — | 句中带 `直接做` / `跳过确认` / `just do it`（高危操作仍会确认） |
| **查看当前状态** | `/01` 或 `/01 status` | — |
| **切许愿模式** | `/01 wish` | `切换许愿模式` / `许愿模式` / `wish mode` |
| **切程序员模式** | `/01 dev` | `切换程序员模式` / `dev mode` |
| **切严格模式** | `/01 strict` | `切换严格模式` / `strict mode` |
| **关闭 / 开启门禁** | `/01 off` · `/01 on` | `关闭确认模式` / `开启确认模式` |

### 安装方法（一键安装 · 支持中美主流 AI 工具）

#### 1. 全平台一键自动安装（最推荐：自动探测你电脑上已装的所有中美 AI 工具）

**macOS / Linux：**
```bash
curl -fsSL https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.sh | bash
```

**Windows (PowerShell)：**
```powershell
irm https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.ps1 | iex
```

**只装给指定工具（例如 DSH、Codex、MiniMax、WorkBuddy）：**
```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.sh | bash -s -- --tool dsh,codex,minimax,workbuddy

# Windows (PowerShell)
$env:TELL_ME_TOOLS="dsh,codex,minimax,workbuddy"; irm https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.ps1 | iex
```

> 常用扩展参数：`--list` 查看支持列表与本机探测状态 · `--all` 全部工具一次装 · `--project` 仅装进当前项目 · `--uninstall` 一键卸载。国内网络如需镜像加速，可先设置 `TELL_ME_RAW_BASE` 环境变量。

**内置支持的 16 款中美主流 AI 工具：**

| 区域 | 工具 | 参数 ID | 默认安装目录 |
| :--- | :--- | :--- | :--- |
| **中国** | **DSH (DeepSeek Harness)** | `dsh` | `~/.dsh/skills/tell-me-0-or-1` |
| **中国** | **WorkBuddy (腾讯)** | `workbuddy` | `~/.workbuddy/skills/` + `~/.codebuddy/skills/` |
| **中国** | **CodeBuddy (腾讯)** | `codebuddy` | `~/.codebuddy/skills/tell-me-0-or-1` |
| **中国** | **MiniMax (MiniMax Code / Mini-Agent)** | `minimax` | `~/.minimax/skills/tell-me-0-or-1` |
| **中国** | **Trae / Trae CN (字节跳动)** | `trae` / `trae-cn` | `~/.trae/skills/` · `~/.trae-cn/skills/` |
| **中国** | **Qoder (阿里)** | `qoder` | `~/.qoder/skills/tell-me-0-or-1` |
| **美国** | **Claude Code (Anthropic)** | `claude` | `~/.claude/skills/tell-me-0-or-1` |
| **美国** | **Codex (OpenAI)** | `codex` | `~/.codex/skills/tell-me-0-or-1` |
| **美国** | **Cursor** | `cursor` | `~/.cursor/skills/tell-me-0-or-1` |
| **美国** | **Windsurf (Codeium)** | `windsurf` | `~/.codeium/windsurf/skills/tell-me-0-or-1` |
| **美国** | **Antigravity / Gemini CLI (Google)** | `antigravity` | `~/.gemini/config/skills/tell-me-0-or-1` |
| **美国** | **OpenCode** | `opencode` | `~/.config/opencode/skills/tell-me-0-or-1` |
| **美国** | **Cline / Roo Code** | `cline` / `roo` | `~/.cline/skills/` · `~/.roo/skills/` |
| **通用** | **Agent Skills 通用标准目录** | `agents` | `~/.agents/skills/tell-me-0-or-1` |

#### 2. Claude Code 插件市场（带防漂移 Hooks + 物理高危硬拦截）

```bash
claude plugin marketplace add tjh01a/tell-me-0-or-1
claude plugin install tell-me-0-or-1@tell-me-0-or-1
```

#### 3. 通用 Agent Skills CLI

```bash
npx skills add tjh01a/tell-me-0-or-1
```

#### 4. 手动下载安装包

前往 [Releases](https://github.com/tjh01a/tell-me-0-or-1/releases) 下载 `tell-me-0-or-1.skill` 或 `tell-me-0-or-1.zip`，直接导入客户端或解压到对应工具的 `skills/` 目录。

#### 5. 非 Hook 客户端防漂移常驻预设（Antigravity / Codex / Cursor / DSH）

纯 Skill 在长对话或未提及触发词时可能漏触发，建议顺手把 [`presets/`](./presets) 里 5 行规则贴进全局配置：
- **Antigravity / Codex / DSH / MiniMax**：复制 [`presets/AGENTS.md`](./presets/AGENTS.md) 到你的全局 `AGENTS.md`
- **Cursor**：复制 [`presets/cursor-rule.mdc`](./presets/cursor-rule.mdc) 到 `.cursor/rules/tell-me-0-or-1.mdc`
- **CLAUDE.md（不用插件时）**：复制 [`presets/claude-md-snippet.md`](./presets/claude-md-snippet.md)

### 可选配置（Hooks 用户）

可在项目根目录放 `.01rc.json` 或 `~/.config/tell-me-0-or-1/config.json`（也支持环境变量 `TELL_ME_DEFAULT_MODE`、`TELL_ME_HARD_GATE`、`TELL_ME_ENABLED`）：

```json
{
  "gate": "on",
  "mode": "wish",
  "hardGate": "destructive"
}
```
> `hardGate` 可选值：`"destructive"`（默认，仅物理拦截高危命令）、`"strict"`（物理拦截所有写文件和非只读命令）、`"off"`（关闭物理拦截，仅保留防漂移提醒）。

### 本地测试与自动化评测

零外部依赖，Node.js ≥ 18 直接运行：

```bash
npm test            # 运行 Hooks 状态机与物理硬门禁集成测试
npm run eval        # 运行 30 道中英评测用例校验 + Skill 规范体检
npm run build       # 本地构建 dist/tell-me-0-or-1.skill 与 .zip
```

如需用真实大模型跑 30 道端到端评测（误拦率 / 漏拦率 / 格式合规率）：

```bash
OPENAI_API_KEY=sk-... EVAL_MODEL=gpt-4o-mini npm run eval:live
```

---

## English

### Why `tell-me-0-or-1`?

Vibe-coding with AI agents usually breaks in one of three ways:
1. **Your prompt is casual or incomplete, so the agent guesses and charges ahead** — scanning the whole repo, installing unexpected packages, editing 6+ files on the wrong assumption, and trapping you in expensive rework loops.
2. **Destructive actions happen too fast** — a slight misunderstanding can trigger `rm -rf`, `git reset --hard`, or `DROP TABLE` before you can stop it.
3. **Rigid approval rules ruin the flow** — asking for confirmation on casual questions or one-line typo fixes creates unbearable friction until you turn it off.

**`Tell Me!!! 0 or 1`** puts a lightweight confirmation gate right in the sweet spot:
- **Zero friction** for chat, Q&A, explanations, and clear small local fixes.
- **3–5 line plain recap** before vague wishes, new features/modules, multi-file edits, or destructive operations — surfacing the goal, plan, and every hidden assumption upfront.
- **One-keystroke decision**: reply **`1`** to run, **`0`** to cancel, or type a quick tweak (small tweaks execute directly; big scope shifts trigger a fresh recap).
- **Anti-drift Claude Code Plugin & Hooks**: `SessionStart` + `UserPromptSubmit` keep Gate & Mode alive across long conversations, and `PreToolUse` physically blocks destructive commands (`rm -rf`, `git reset --hard`, `DROP TABLE`) — or all writes in `strict` mode — until you reply `1`.

| Without `tell-me-0-or-1` | With `tell-me-0-or-1` |
| :--- | :--- |
| You: *"Add one-click export and clean up the messy table."* | You: *"Add one-click export and clean up the messy table."* |
| Agent charges ahead: scans repo, adds 2 deps, edits 7 files, exports PDF, drops old columns. | Agent pauses 3s, inspects read-only, and sends a **4-line plain recap** (goal, 2 steps, default CSV). |
| You: *"I wanted Excel and needed those columns!"* → revert + 3 rework rounds. | You reply `Use xlsx` (runs directly) or **`1`** → **right on the first try**. |

### Modes

| Mode | Best For | Style & Pre-check | Gate Trigger |
| :--- | :--- | :--- | :--- |
| **`wish`** *(default)* | Vibe-coding, non-programmers, rough ideas | Plain human language, zero jargon, explicit `Defaults`, minimal read-only peek | Vague wishes, new features, broad multi-file edits, destructive ops |
| **`dev`** | Structured engineering, refactoring | Concise engineering scope + tests/verification, focused read-only check | Vague specs, new modules/architecture, **2+ files**, destructive ops |
| **`strict`** | Sensitive repos, production configs | Explicit target files & commands | **Every** file write, edit, or non-read-only command |

### Commands

| Action | Slash Command | Natural Language (EN / ZH) |
| :--- | :--- | :--- |
| **Run it** | — | `1` / `ok` / `yes` / `go ahead` / `好` / `执行` |
| **Cancel** | — | `0` / `cancel` / `never mind` / `取消` / `算了` |
| **Tweak / add** | — | Just type it (small tweaks run immediately; big shifts re-recap) |
| **Skip once** | — | Include `just do it` / `skip confirmation` / `直接做` *(never skips destructive ops)* |
| **Check status** | `/01` or `/01 status` | — |
| **Switch mode** | `/01 wish` · `/01 dev` · `/01 strict` | `wish mode` · `dev mode` · `strict mode` |
| **Toggle gate** | `/01 off` · `/01 on` | `disable confirmation mode` · `enable confirmation mode` |

### Installation

**One-Click Auto-Installer (16 US & China AI Tools: Claude Code, Codex, Cursor, Windsurf, Antigravity, OpenCode, Cline, Roo Code, DSH, WorkBuddy, CodeBuddy, MiniMax, Trae, Qoder, `~/.agents/skills`):**
```bash
# macOS / Linux (auto-detect installed tools)
curl -fsSL https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.sh | bash

# macOS / Linux (pick specific tools)
curl -fsSL https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.sh | bash -s -- --tool dsh,codex,minimax,workbuddy
```
```powershell
# Windows PowerShell (auto-detect installed tools)
irm https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.ps1 | iex

# Windows PowerShell (pick specific tools)
$env:TELL_ME_TOOLS="dsh,codex,minimax,workbuddy"; irm https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.ps1 | iex
```

**Claude Code Plugin (includes anti-drift Hooks & destructive hard gate):**
```bash
claude plugin marketplace add tjh01a/tell-me-0-or-1
claude plugin install tell-me-0-or-1@tell-me-0-or-1
```

**Standalone Skill via Skills CLI:**
```bash
npx skills add tjh01a/tell-me-0-or-1
```

**Always-on presets for non-hook clients:** see [`presets/AGENTS.md`](./presets/AGENTS.md), [`presets/cursor-rule.mdc`](./presets/cursor-rule.mdc), and [`presets/claude-md-snippet.md`](./presets/claude-md-snippet.md).

**Manual download:** grab `tell-me-0-or-1.skill` or `tell-me-0-or-1.zip` from [Releases](https://github.com/tjh01a/tell-me-0-or-1/releases).

### Repo Structure

```text
tell-me-0-or-1/
├── install.sh / install.ps1 # Zero-dep one-click installers (macOS / Linux / Windows)
├── .claude-plugin/          # Claude Code plugin & marketplace manifests
├── skills/tell-me-0-or-1/   # Core compact SKILL.md + progressive-disclosure references/
├── hooks/                   # Zero-dep Node hooks (SessionStart, UserPromptSubmit, PreToolUse)
├── presets/                 # Always-on rule snippets for Antigravity, Codex, Cursor, DSH, CLAUDE.md
├── evals/                   # 30 bilingual eval cases + offline/live eval runner
├── tests/                   # Automated hook, hard-gate, and installer integration tests
└── scripts/                 # Universal Node installer & cross-platform .skill / .zip packager
```

---

## License

MIT License. See [LICENSE](./LICENSE) for details.
