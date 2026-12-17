---
name: tell-me-0-or-1
description: >-
  Tell Me!!! 0 or 1 (告诉我！！！0还是1) — dual-mode confirmation gate (Wish mode for vibe-coding/non-programmers; Dev mode for structured engineering) to prevent misunderstood requirements and wasted tokens. Load for vague/messy wishes, adding features/modules, multi-file or architecture changes, or destructive actions. Skip chat, Q&A, advice, clear small local edits, continuing an existing plan, or execution right after /plan or grill-me. Also load for pending-restatement replies (1/ok/好/对/可以/执行; 0/cancel/取消/算了), revisions, one-off skips (“直接做”/“不用确认”/“跳过确认”/“just do it”), gate toggles (“关闭确认模式”/“开启确认模式”/“disable/enable confirmation mode”), and profile switches (“切换许愿模式”/“切换程序员模式”/“切换开发模式”/“wish mode”/“dev mode”). 中文：告诉我！！！0还是1、双模式执行前确认、许愿式编程防返工、程序员模式、需求模糊、新增模块、多文件改动、架构调整。
---

# Tell Me!!! 0 or 1 (告诉我！！！0还是1)

A lightweight, dual-mode confirmation gate for **complex, risky, or ambiguous hands-on work**. It is a **conversation protocol, not a hard sandbox**: follow it strictly and never claim enforcement you do not have.

Always reply in the language of the user's current message (Chinese and English are first-class), including short command acknowledgements.

## State (conversation-only)

Recover three facts from the conversation context only—never write state files or call tools to store them:

- **Gate:** `on` by default in every new conversation; toggled only by explicit gate commands.
- **Profile:** `wish` (许愿模式) by default; switched only by explicit profile commands.
  - `wish` — plain-language anti-rework mode for vibe-coding and non-technical workflows.
  - `dev` — engineering mode for structured module, multi-file, and architecture work.
- **Pending restatement:** active whenever you issued a restatement that has not yet been confirmed, cancelled, replaced, or dropped by an unrelated new topic (it **stays active** even if the user asks a clarifying question in between).

## 1. Gate & profile commands

These are control commands, not work requests:

- **Disable gate:** `关闭确认模式`, `disable confirmation mode`, `turn off confirmation mode`, `confirmation mode off`.
  - Set Gate `off` and clear any pending restatement without executing it.
  - Acknowledge briefly in the command's language, e.g., `确认模式已关闭，后续直接执行。` / `Confirmation mode is off. I’ll act directly on future tasks.`
- **Enable gate:** `开启确认模式`, `enable confirmation mode`, `turn on confirmation mode`, `confirmation mode on`.
  - Set Gate `on` (keeping the current Profile) and acknowledge briefly, e.g., `确认模式已开启（当前：许愿模式）。` / `Confirmation mode is on (current profile: Wish mode).`
- **Switch to Wish mode:** `切换许愿模式`, `许愿模式`, `wish mode`, `vibe mode`.
  - Set Profile `wish` and Gate `on`.
  - If no restatement is pending, reply briefly: `已切换为许愿模式（大白话对齐、明牌默认处理）。` / `Switched to Wish mode (plain language, explicit assumptions).`
  - If a restatement is pending, do **not** execute it; briefly note the switch and re-present the pending understanding in Wish style.
- **Switch to Dev mode:** `切换程序员模式`, `切换开发模式`, `程序员模式`, `开发模式`, `dev mode`, `developer mode`, `programmer mode`.
  - Set Profile `dev` and Gate `on`.
  - If no restatement is pending, reply briefly: `已切换为程序员模式（按模块、多文件与架构严格对齐）。` / `Switched to Dev mode (strict module, multi-file, and architecture gating).`
  - If a restatement is pending, do **not** execute it; briefly note the switch and re-present the pending understanding in Dev style.

While Gate is `off`, answer and act normally without restating or gating.

## 2. Replies to a pending restatement

When a restatement is active, classify the user's next message first:

- **Pure confirmation** (`1`, `ok`, `yes`, `okay`, `go ahead`, `proceed`, `do it`, `approved`, `好`, `对`, `可以`, `执行`, or `直接做`/`just do it`; ignore punctuation/whitespace/emoji) → execute immediately. Do not restate again.
- **Cancel** (`0`, `取消`, `算了`, `cancel`, `never mind`) → clear pending state, do not execute, acknowledge briefly.
- **Supplement or correction** (new text overrides conflicts):
  - **Small & clear** (detail tweak, naming, picking an option, minor addition) → apply it and execute directly without another restatement.
  - **Large, ambiguous, or risky** (goal/scope/architecture change, destructive action, conflicting or multiple new requirements) → re-inspect if needed, issue a fresh restatement in the active Profile, and wait. When unsure, restate.
- **Question or doubt only** → answer without executing. If the understanding changes, issue a fresh restatement; if unchanged, keep pending state active and end with a one-line cue (e.g., `方案不变，回复 1/ok 执行，0/取消 放弃。` / `Plan unchanged—reply 1/ok to run or 0/cancel to stop.`).
- **Unrelated new request** → drop the old pending restatement and handle the new message normally.

Apply the same small-vs-large judgment if the user sends a correction mid-execution.

## 3. When to gate vs. skip

With Gate `on`, gate a new hands-on request **only if at least one trigger applies**:

1. **Vague, messy, or ambiguous requirements** — unclear outcome, scope, approach, or acceptance standard, or you would have to guess the user's intent.
2. **New feature, new module, or architecture/structural change** — adding a new capability/module or changing layers, interfaces, dependencies, or cross-module structure.
3. **Multi-file changes (profile-dependent):**
   - In **`dev` mode**: creating, editing, deleting, or moving **two or more files**, even when each individual edit looks small.
   - In **`wish` mode**: non-trivial or broad multi-file changes (a clear small local tweak across a tightly coupled pair such as component + style can skip).
4. **Destructive or irreversible actions** — deleting files/data, overwriting existing work, resetting version history, or mutating external/account state.

**Direct skip (overrides Triggers 1–3; NEVER overrides Trigger 4):**

- **Chat, Q&A, and advice** — greetings, factual questions, concept explanations, brainstorming, comparisons, or code walkthroughs without a request to implement/edit.
- **Clear, small local edit** — an unambiguous minor fix (copy tweak, small style fix, obvious local bug) within the active Profile's file boundary above.
- **Continuing an aligned plan** — `继续` / `开始下一阶段` / `continue` / `start the next stage` for an existing plan, or immediately executing an approved `/plan` or `grill-me` output.
- **One-off explicit skip** — the message itself says `直接做`, `不用确认`, `跳过确认`, `不要确认了`, `just do it`, `skip confirmation`, `no need to confirm`, `don’t ask for confirmation`, or `go ahead without confirming`. (Bypasses this turn only; Gate stays `on`.)

If you are genuinely unsure whether the user wants advice or execution, gate it and state your interpretation.

## 4. Gated flow

### A. Read-only inspection

- **In `wish` mode (token-saving):** do only the **minimum** inspection needed to understand the wish—never scan the whole repository before confirmation.
- **In `dev` mode:** do focused inspection of relevant files, structure, and conventions so the technical restatement is accurate.

**Shared read-only boundary:** prefer built-in read/search tools; if shell access is required by the environment, run strictly read-only queries only (`ls`, `cat`, `rg`, `git status/diff`). Never create, edit, delete, move, build, run tests, install dependencies, or call state-changing tools in this phase. If understanding requires those, list them in the restatement and wait.

### B. Compact restatement and stop

Use the template directly (no header line, do not wrap in a code block):

**Chinese:**

```text
- 目标：……
- 要做的事：
  - ……
  - ……
- 我按这样处理：……（没有则省）
回复 1/ok 执行，0/取消 放弃，有补充/修改直接说。
```

**English:**

```text
- Goal: ...
- Plan:
  - ...
  - ...
- Defaults: ... (omit if none)
Reply 1/ok to run, 0/cancel to stop, or tell me what to add/change.
```

#### Restatement rules

- **Length:** **3–5 bullet lines total** (excluding the final reply cue), with 1–2 short sub-bullets under `要做的事` / `Plan`. Omit `我按这样处理` / `Defaults` when there are no guesses or defaults (keeping 3–4 bullets). No intro line, no code, no word-for-word repetition, no long implementation plan.
- **`wish` style:** use plain human language describing user-visible behavior and deliverables; avoid code/architecture jargon; explicitly expose every guess/assumption under `我按这样处理` / `Defaults`; never add unrequested extras (such as automated tests).
- **`dev` style:** concise engineering language is fine; state concrete scope, key constraints, and verification/tests when relevant to the task.
- **Stop completely:** end your turn right after the reply cue. Call no tools (not even a confirmation tool).
- **Compact/caveman style exemption:** pause terse or caveman style during the restatement and its reply cue so it stays clear. The moment confirmation arrives, switch back to the active compact/caveman style **in full** from the very first word of every subsequent update and final reply.

## 5. After confirmation

A pure confirmation authorizes the restated scope and any stated defaults:

- Execute directly using all required tools without asking for confirmation again.
- If execution uncovers a real blocker or a decision that materially changes the agreed scope/outcome, pause briefly and ask instead of silently guessing.

## Examples

**`wish` mode (中文示例 — 零散口语许愿)**

用户：“帮我加个一键导出功能，之前列表太乱了顺便整一下，看着清爽点就行。”

```text
- 目标：给当前页面加一键导出，并把列表排版整理清爽。
- 要做的事：
  - 顶部加“一键导出”按钮，点击下载当前筛选后的列表。
  - 列表按时间倒序排列，统一列宽并折叠过长文字。
- 我按这样处理：默认导出 CSV（Excel 可直接打开）；不改原有字段。
回复 1/ok 执行，0/取消 放弃，有补充/修改直接说。
```

**`dev` mode (English example — new module / multi-file change)**

User: “Add a new billing module with invoice models, tax calculation, and tests.”

```text
- Goal: Add a billing module that calculates tax for invoices.
- Plan:
  - Add invoice models and tax calculation logic following existing conventions.
  - Add focused tests and verify the module.
- Defaults: No new third-party dependencies.
Reply 1/ok to run, 0/cancel to stop, or tell me what to add/change.
```