#!/usr/bin/env node
import {
  classifyPrompt,
  formatBanner,
  loadSessionState,
  readStdinJson,
  saveSessionState,
} from "./lib/state.mjs";

const input = readStdinJson();
const sessionId = input.session_id || input.sessionId || "default";
const cwd = input.cwd || process.cwd();
const prompt = input.prompt || input.user_prompt || "";

let state = loadSessionState(sessionId, cwd);
const parsed = classifyPrompt(prompt);
let additionalContext = "";

if (parsed.type === "command") {
  if (parsed.action === "status") {
    additionalContext = `${formatBanner(state)} Status check only — report current gate/mode concisely in user's language and do not execute any pending work.`;
  } else if (parsed.action === "gate") {
    state = saveSessionState(sessionId, {
      ...state,
      gate: parsed.gate,
      approvedForTurn: false,
      oneOffSkip: false,
    });
    additionalContext = `${formatBanner(state)} Gate switched to ${state.gate.toUpperCase()}. Acknowledge briefly in user's language without executing pending work.`;
  } else if (parsed.action === "mode") {
    state = saveSessionState(sessionId, {
      ...state,
      gate: "on",
      mode: parsed.mode,
      approvedForTurn: false,
      oneOffSkip: false,
    });
    additionalContext = `${formatBanner(state)} Mode switched to "${state.mode}" (Gate ON). If a recap is pending, re-present it in ${state.mode} style without executing; otherwise acknowledge briefly.`;
  }
} else if (state.gate === "on") {
  if (parsed.type === "confirm") {
    state = saveSessionState(sessionId, {
      ...state,
      approvedForTurn: true,
      oneOffSkip: false,
    });
    additionalContext = `${formatBanner(state)} User confirmed (1/ok). Execute the agreed scope directly without restating; resume any active terse/caveman style immediately.`;
  } else if (parsed.type === "cancel") {
    state = saveSessionState(sessionId, {
      ...state,
      approvedForTurn: false,
      oneOffSkip: false,
    });
    additionalContext = `${formatBanner(state)} User cancelled (0/cancel). Clear pending recap, do not execute, acknowledge briefly.`;
  } else if (parsed.type === "one_off_skip") {
    state = saveSessionState(sessionId, {
      ...state,
      approvedForTurn: false,
      oneOffSkip: true,
    });
    additionalContext = `${formatBanner(state)} One-off skip requested for this turn (non-destructive work only; still gate destructive/irreversible actions).`;
  } else {
    state = saveSessionState(sessionId, {
      ...state,
      approvedForTurn: false,
      oneOffSkip: false,
    });
    additionalContext = `${formatBanner(state)} Apply tell-me-0-or-1 (${state.mode}): 3-5 line plain recap + stop if trigger applies; skip directly for chat/Q&A/clear small local edits${state.mode === "strict" ? " (strict mode gates all writes)" : ""}.`;
  }
}

if (additionalContext) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "UserPromptSubmit",
        additionalContext,
      },
    })
  );
}
