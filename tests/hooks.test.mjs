import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function makeTmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "tell-me-0-or-1-test-"));
}

function runHook(scriptName, payload, extraEnv = {}) {
  const scriptPath = path.join(ROOT, "hooks", scriptName);
  const res = spawnSync(process.execPath, [scriptPath], {
    input: JSON.stringify(payload),
    encoding: "utf8",
    env: { ...process.env, ...extraEnv },
  });
  assert.equal(res.status, 0, `Hook ${scriptName} failed: ${res.stderr}`);
  const out = res.stdout.trim();
  return out ? JSON.parse(out) : null;
}

test("SessionStart initializes default wish mode with destructive hardGate", () => {
  const stateDir = makeTmpDir();
  const out = runHook(
    "session-start.mjs",
    { session_id: "s1", cwd: stateDir },
    { TELL_ME_STATE_DIR: stateDir }
  );
  assert.equal(out.hookSpecificOutput.hookEventName, "SessionStart");
  assert.match(out.hookSpecificOutput.additionalContext, /\[0\/1 Gate: ON \| mode=wish \| hardGate=destructive\]/);
});

test("UserPromptSubmit switches modes and toggles gate deterministically", () => {
  const stateDir = makeTmpDir();
  const env = { TELL_ME_STATE_DIR: stateDir };

  runHook("session-start.mjs", { session_id: "s2", cwd: stateDir }, env);

  const devOut = runHook("prompt-tracker.mjs", { session_id: "s2", prompt: "/01 dev", cwd: stateDir }, env);
  assert.match(devOut.hookSpecificOutput.additionalContext, /mode=dev/);

  const statusOut = runHook("prompt-tracker.mjs", { session_id: "s2", prompt: "/01 status", cwd: stateDir }, env);
  assert.match(statusOut.hookSpecificOutput.additionalContext, /mode=dev/);

  const offOut = runHook("prompt-tracker.mjs", { session_id: "s2", prompt: "关闭确认模式", cwd: stateDir }, env);
  assert.match(offOut.hookSpecificOutput.additionalContext, /Gate: OFF/);

  // Normal prompt while Gate OFF emits nothing (zero overhead)
  const quietOut = runHook("prompt-tracker.mjs", { session_id: "s2", prompt: "帮我重构", cwd: stateDir }, env);
  assert.equal(quietOut, null);

  const onOut = runHook("prompt-tracker.mjs", { session_id: "s2", prompt: "/01 on", cwd: stateDir }, env);
  assert.match(onOut.hookSpecificOutput.additionalContext, /Gate: ON \| mode=dev/);
});

test("HardGate allows normal Edit in wish/dev (zero friction) but blocks destructive Bash until 1", () => {
  const stateDir = makeTmpDir();
  const env = { TELL_ME_STATE_DIR: stateDir };

  runHook("session-start.mjs", { session_id: "s3", cwd: stateDir }, env);

  // Small local Edit in wish mode -> allowed
  const editOut = runHook(
    "hard-gate.mjs",
    { session_id: "s3", tool_name: "Edit", tool_input: { file_path: "README.md" }, cwd: stateDir },
    env
  );
  assert.equal(editOut, null);

  // Destructive Bash even after one-off skip ("直接做") -> DENIED
  runHook("prompt-tracker.mjs", { session_id: "s3", prompt: "删掉 dist 直接做", cwd: stateDir }, env);
  const rmBlocked = runHook(
    "hard-gate.mjs",
    { session_id: "s3", tool_name: "Bash", tool_input: { command: "rm -rf dist/" }, cwd: stateDir },
    env
  );
  assert.equal(rmBlocked.hookSpecificOutput.permissionDecision, "deny");

  // User explicitly confirms with "1" -> ALLOWED
  runHook("prompt-tracker.mjs", { session_id: "s3", prompt: "1", cwd: stateDir }, env);
  const rmAllowed = runHook(
    "hard-gate.mjs",
    { session_id: "s3", tool_name: "Bash", tool_input: { command: "rm -rf dist/" }, cwd: stateDir },
    env
  );
  assert.equal(rmAllowed, null);

  // Next unrelated turn re-locks automatically
  runHook("prompt-tracker.mjs", { session_id: "s3", prompt: "reset git", cwd: stateDir }, env);
  const resetBlocked = runHook(
    "hard-gate.mjs",
    { session_id: "s3", tool_name: "Bash", tool_input: { command: "git reset --hard HEAD~1" }, cwd: stateDir },
    env
  );
  assert.equal(resetBlocked.hookSpecificOutput.permissionDecision, "deny");
});

test("Strict mode blocks Write/Edit and mutating Bash, allows read-only Bash, unlocks on 1", () => {
  const stateDir = makeTmpDir();
  const env = { TELL_ME_STATE_DIR: stateDir };

  runHook("session-start.mjs", { session_id: "s4", cwd: stateDir }, env);
  runHook("prompt-tracker.mjs", { session_id: "s4", prompt: "/01 strict", cwd: stateDir }, env);
  runHook("prompt-tracker.mjs", { session_id: "s4", prompt: "改一下首页文案", cwd: stateDir }, env);

  // Read-only Bash is allowed
  const roOut = runHook(
    "hard-gate.mjs",
    { session_id: "s4", tool_name: "Bash", tool_input: { command: "git status && ls -la" }, cwd: stateDir },
    env
  );
  assert.equal(roOut, null);

  // Write tool is denied in strict mode
  const writeBlocked = runHook(
    "hard-gate.mjs",
    { session_id: "s4", tool_name: "Write", tool_input: { file_path: "src/index.ts" }, cwd: stateDir },
    env
  );
  assert.equal(writeBlocked.hookSpecificOutput.permissionDecision, "deny");

  // Confirm with "好！" unlocks Write
  runHook("prompt-tracker.mjs", { session_id: "s4", prompt: "好！", cwd: stateDir }, env);
  const writeAllowed = runHook(
    "hard-gate.mjs",
    { session_id: "s4", tool_name: "Write", tool_input: { file_path: "src/index.ts" }, cwd: stateDir },
    env
  );
  assert.equal(writeAllowed, null);
});
