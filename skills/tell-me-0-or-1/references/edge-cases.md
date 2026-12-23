# Edge Cases & Extended Reference

Consult this reference only when handling tricky transitions, mid-execution discoveries, or hook-integrated sessions.

## 1. Mid-Execution Scope Shifts & Corrections

- **User sends a correction while you are executing:** apply the same small-vs-large rule as pending replies.
  - Small clear tweak (e.g., "use `Decimal` instead of `float`") → adapt and continue.
  - Material scope/goal change or new destructive op → pause, issue a fresh 3–5 bullet recap, wait for `1`/`0`.
- **Execution uncovers an unexpected blocker or blast radius jump:**
  - Example: in `dev` mode you expected 2 files, then discover a shared DB schema migration or 10+ unrelated files need breaking edits.
  - Pause before applying the unexpected change, summarize the surprise in 2–3 plain lines, and ask for `1`/`0`.

## 2. Destructive Action Examples (Never Auto-Skip)

Even if the user includes `直接做` / `just do it`, confirm before executing irreversible operations unless the user already confirmed that exact destructive action in a prior `0/1` recap:

- Deleting files, directories, database tables, or production/local user data (`rm -rf`, `DROP TABLE`, `TRUNCATE`).
- Rewriting or discarding version history (`git reset --hard`, `git push --force`, `git clean -fd`).
- Overwriting unbacked-up user files or mutating external/account state (sending emails, deploying, publishing packages, modifying cloud resources).

## 3. Clarification During Pending Recap

User asks a question while a recap is pending (e.g., "为什么默认导出 CSV？" / "Why CSV instead of Excel?"):
- Answer concisely without editing any files or running mutating tools.
- If the plan stays the same, keep pending active and end with a single cue line:
  - ZH: `方案不变，回复 1/ok 执行，0/取消 放弃。`
  - EN: `Plan unchanged — reply 1/ok to run or 0/cancel to stop.`
- If the user's follow-up implies a change, treat it as a small or large tweak accordingly.

## 4. Hook Coordination (Claude Code & Compatible Clients)

When installed with the `tell-me-0-or-1` plugin hooks:
- `SessionStart` and `UserPromptSubmit` inject a one-line status banner such as `[0/1 Gate: ON | mode=wish | hardGate=destructive]`.
- Treat that banner as the authoritative Gate and Profile state for the turn.
- If `PreToolUse` denies a tool call with a `[0/1 Hard Gate]` reason, do **not** retry or work around the denial; immediately present the 3–5 line recap and wait for the user to reply `1` or `0`.

## 5. Multi-Style Coexistence (Caveman / Terse Modes)

- During a `0/1` recap and its reply cue, temporarily write clear, complete plain language so non-programmers and engineers never misread scope or defaults.
- The instant the user confirms (`1`/`ok`/small tweak), return completely to any active terse/caveman style from the very first word of progress updates and the final summary.
