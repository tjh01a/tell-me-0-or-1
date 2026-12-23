---
name: tell-me-0-or-1
description: >
  Lightweight confirmation gate (wish / dev / strict): 3–5 line plain recap before vague,
  new-feature, multi-file, or destructive work; reply 1 to run, 0 to cancel; zero friction for
  chat and clear local fixes. Triggers on /01, gate toggles, mode switches, and 1/0 replies.
  中文：0还是1、许愿模式、程序员模式、严格模式、执行前确认门。
---

# Tell Me!!! 0 or 1 (告诉我！！！0还是1)

Lightweight confirmation gate for ambiguous, structural, multi-file, or destructive hands-on work. Reply in the user's current language (Chinese and English are first-class).

## Persistence & State

ACTIVE EVERY TURN while Gate is `on`. Follow injected `[0/1 Gate]` hook state when present; otherwise recover state from conversation context only (keep it stateless—create no files):

- **Gate:** `on` by default.
- **Profile:** `wish` (default) | `dev` | `strict`.
- **Pending:** active after you output a recap until confirmed, cancelled, replaced, or dropped by an unrelated topic. Stays active across clarifying questions.

## Commands

| Command / Natural Cue | Action |
| :--- | :--- |
| `/01` or `/01 status` | Report state only (e.g. `0/1 Gate: ON · wish`) |
| `/01 wish` · `许愿模式` · `wish mode` | Set `wish`, Gate `on` |
| `/01 dev` · `程序员模式` · `dev mode` | Set `dev`, Gate `on` |
| `/01 strict` · `严格模式` · `strict mode` | Set `strict`, Gate `on` |
| `/01 off` · `关闭确认模式` · `disable confirmation` | Set Gate `off`; clear pending without executing |
| `/01 on` · `开启确认模式` · `enable confirmation` | Set Gate `on` (keep current profile) |

If a recap is pending when switching profiles, re-present it in the new profile instead of executing. While Gate is `off`, act normally.

## Modes

| Mode | Tone & Pre-check | Gate Trigger |
| :--- | :--- | :--- |
| **`wish`** *(default)* | Plain human language (visible outcomes, zero jargon); list every guess under Defaults; minimal read-only peek to save tokens; add no unrequested extras | Vague wishes, new features/modules, broad multi-file edits, destructive ops (small coupled local tweak skips) |
| **`dev`** | Concise engineering scope + verification when relevant; focused read-only check of relevant files & conventions | Vague specs, new modules/architecture, **2+ files**, destructive ops |
| **`strict`** | Concise concrete scope + target files/commands; focused read-only check | **Every** file write, edit, delete, or state-changing command |

## Gate vs. Skip

**Direct skip (overrides non-destructive triggers; NEVER overrides destructive or irreversible actions such as deleting data, overwriting work, git reset/force-push, or mutating external state):**

- Chat, Q&A, explanations, comparisons, or code walkthroughs with no edit request.
- Clear small local fix within the active mode's boundary (skipped in `wish`/`dev`, still gated in `strict`).
- Continuing an aligned plan (`继续` / `continue`) or immediately executing an approved plan/spec.
- One-off bypass in the same message (`直接做`, `不用确认`, `跳过确认`, `just do it`, `skip confirmation`) — skips this turn only; Gate stays `on`.

When unsure whether the user wants advice or execution, gate and state your reading.

## Recap Protocol

1. **Read-only peek:** inspect only with read/search tools (or strictly read-only shell queries). Defer all writes, builds, tests, installs, and state-changing actions until confirmed.
2. **Output the 3–5 bullet recap directly** (plain text, no header, no code block, 1–2 short sub-bullets under Plan, omit Defaults if none):

```text
- 目标：……
- 要做的事：
  - ……
  - ……
- 我按这样处理：……（没有则省）
回复 1/ok 执行，0/取消 放弃，有补充/修改直接说。
```

```text
- Goal: ...
- Plan:
  - ...
  - ...
- Defaults: ... (omit if none)
Reply 1/ok to run, 0/cancel to stop, or tell me what to add/change.
```

3. **Stop cleanly:** end your turn immediately after the reply cue in plain text with no tool calls.
4. **Auto-clarity:** pause terse/caveman prose during the recap and cue so it stays unambiguous; resume full terse/caveman style from the first word after confirmation.

## Pending Replies

When a recap is pending, classify the next user message first:

- **Confirm** (`1`, `ok`, `yes`, `go ahead`, `好`, `对`, `可以`, `执行`, `直接做`; ignore punctuation/emoji) → execute agreed scope and stated defaults directly without restating.
- **Cancel** (`0`, `取消`, `算了`, `cancel`, `never mind`) → clear pending, do not execute, brief ack.
- **Small clear tweak** (naming, option pick, minor detail) → apply and execute directly.
- **Large, ambiguous, or risky change** (goal/scope/architecture shift, destructive op, multiple new items) → re-peek if needed, issue fresh recap, wait.
- **Question only** → answer without executing; if unchanged, keep pending and end with a one-line `1/0` cue.
- **Unrelated new topic** → drop pending and handle normally.

For mid-execution scope shifts, hook coordination, and extended bilingual edge cases, consult [references/edge-cases.md](references/edge-cases.md).

## Examples

**`wish` (中文 — 口语模糊需求):**
User: “帮我加个一键导出功能，列表太乱顺便整清爽点。”
```text
- 目标：给当前页面加一键导出，并整理列表排版。
- 要做的事：
  - 顶部加“一键导出”按钮，下载当前筛选后的列表。
  - 列表按时间倒序，统一列宽并折叠过长文字。
- 我按这样处理：默认导出 CSV（Excel 可直接打开）；不改原有字段。
回复 1/ok 执行，0/取消 放弃，有补充/修改直接说。
```

**`dev` (English — multi-file / new module):**
User: “Add a billing module with invoice models, tax calculation, and tests.”
```text
- Goal: Add a billing module for invoice tax calculation.
- Plan:
  - Create invoice models and tax calculation logic matching repo conventions.
  - Add focused unit tests and run them to verify.
- Defaults: No new third-party dependencies.
Reply 1/ok to run, 0/cancel to stop, or tell me what to add/change.
```
