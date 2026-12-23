#!/usr/bin/env node
import {
  formatBanner,
  isDestructiveCommand,
  isReadOnlyCommand,
  loadSessionState,
  readStdinJson,
} from "./lib/state.mjs";

const WRITE_TOOLS = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);

const input = readStdinJson();
const sessionId = input.session_id || input.sessionId || "default";
const cwd = input.cwd || process.cwd();
const toolName = input.tool_name || input.toolName || "";
const toolInput = input.tool_input || input.toolInput || {};

const state = loadSessionState(sessionId, cwd);

// Gate off or hard-gate explicitly disabled -> allow
if (state.gate === "off" || state.hardGate === "off") {
  process.exit(0);
}

// Explicit user confirmation (1 / ok / etc.) unlocks this turn
if (state.approvedForTurn) {
  process.exit(0);
}

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: `${formatBanner(state)} [0/1 Hard Gate] ${reason}`,
        additionalContext:
          "Do not retry or bypass this denial. Present a concise 3-5 line plain recap of the planned action and end your turn waiting for the user to reply 1/ok or 0/cancel.",
      },
    })
  );
  process.exit(0);
}

// 1. Destructive Bash commands are ALWAYS blocked until explicit confirmation (even with one-off skip)
if (toolName === "Bash") {
  const command = String(toolInput.command || "");
  if (isDestructiveCommand(command)) {
    deny(
      `Blocked destructive command before user confirmation: "${command.slice(0, 120)}". Recap the impact and wait for 1/ok.`
    );
  }
}

// 2. Strict mode (or hardGate=strict): block all writes and non-read-only commands until confirmed or one-off skip
const enforceStrict = state.mode === "strict" || state.hardGate === "strict";
if (enforceStrict && !state.oneOffSkip) {
  if (WRITE_TOOLS.has(toolName)) {
    const target = toolInput.file_path || toolInput.path || "file";
    deny(
      `Strict mode blocks ${toolName} on "${target}" before confirmation. Show a 3-5 line recap and wait for 1/ok.`
    );
  }
  if (toolName === "Bash") {
    const command = String(toolInput.command || "");
    if (!isReadOnlyCommand(command)) {
      deny(
        `Strict mode blocks non-read-only Bash command before confirmation: "${command.slice(0, 120)}".`
      );
    }
  }
}

process.exit(0);
