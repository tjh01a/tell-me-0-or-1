#!/usr/bin/env node
import {
  formatBanner,
  loadSessionState,
  readStdinJson,
  saveSessionState,
} from "./lib/state.mjs";

const input = readStdinJson();
const sessionId = input.session_id || input.sessionId || "default";
const cwd = input.cwd || process.cwd();

const state = saveSessionState(sessionId, {
  ...loadSessionState(sessionId, cwd),
  approvedForTurn: false,
  oneOffSkip: false,
});

const banner = formatBanner(state);

const additionalContext =
  state.gate === "on"
    ? `${banner} Active tell-me-0-or-1 confirmation gate. For vague, new-feature, multi-file (${state.mode === "dev" ? "2+ files" : state.mode === "strict" ? "all edits" : "broad edits"}), or destructive work: inspect read-only, output a 3-5 line plain recap, and wait for 1/ok or 0/cancel. Zero friction for chat, Q&A, and clear local fixes (except in strict mode). Commands: /01 wish|dev|strict|on|off|status.`
    : `${banner} Confirmation gate is OFF. Act directly unless user runs /01 on or switches modes.`;

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext,
    },
  })
);
