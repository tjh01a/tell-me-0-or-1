import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const VALID_MODES = new Set(["wish", "dev", "strict"]);
export const VALID_HARD_GATES = new Set(["destructive", "strict", "off"]);

export function getStateDir() {
  return process.env.TELL_ME_STATE_DIR || path.join(os.tmpdir(), "tell-me-0-or-1");
}

export function sanitizeSessionId(sessionId) {
  const raw = String(sessionId || "default");
  return raw.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "default";
}

export function getSessionFilePath(sessionId) {
  return path.join(getStateDir(), `session-${sanitizeSessionId(sessionId)}.json`);
}

function readJsonSafe(filePath) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

export function resolveConfig(cwd = process.cwd()) {
  const userConfigDir =
    process.platform === "win32" && process.env.APPDATA
      ? path.join(process.env.APPDATA, "tell-me-0-or-1")
      : path.join(os.homedir(), ".config", "tell-me-0-or-1");

  const userCfg = readJsonSafe(path.join(userConfigDir, "config.json")) || {};
  const repoCfg = readJsonSafe(path.join(cwd, ".01rc.json")) || {};

  const merged = {
    gate: "on",
    mode: "wish",
    hardGate: "destructive",
    ...userCfg,
    ...repoCfg,
  };

  if (process.env.TELL_ME_ENABLED === "false" || process.env.TELL_ME_ENABLED === "0") {
    merged.gate = "off";
  } else if (process.env.TELL_ME_ENABLED === "true" || process.env.TELL_ME_ENABLED === "1") {
    merged.gate = "on";
  }

  if (process.env.TELL_ME_DEFAULT_MODE && VALID_MODES.has(process.env.TELL_ME_DEFAULT_MODE)) {
    merged.mode = process.env.TELL_ME_DEFAULT_MODE;
  }

  if (process.env.TELL_ME_HARD_GATE && VALID_HARD_GATES.has(process.env.TELL_ME_HARD_GATE)) {
    merged.hardGate = process.env.TELL_ME_HARD_GATE;
  }

  return {
    gate: merged.gate === "off" ? "off" : "on",
    mode: VALID_MODES.has(merged.mode) ? merged.mode : "wish",
    hardGate: VALID_HARD_GATES.has(merged.hardGate) ? merged.hardGate : "destructive",
  };
}

export function loadSessionState(sessionId, cwd) {
  const existing = readJsonSafe(getSessionFilePath(sessionId));
  if (existing && (existing.gate === "on" || existing.gate === "off")) {
    return {
      gate: existing.gate,
      mode: VALID_MODES.has(existing.mode) ? existing.mode : "wish",
      hardGate: VALID_HARD_GATES.has(existing.hardGate) ? existing.hardGate : "destructive",
      approvedForTurn: Boolean(existing.approvedForTurn),
      oneOffSkip: Boolean(existing.oneOffSkip),
      updatedAt: existing.updatedAt || Date.now(),
    };
  }
  const defaults = resolveConfig(cwd);
  return {
    ...defaults,
    approvedForTurn: false,
    oneOffSkip: false,
    updatedAt: Date.now(),
  };
}

export function saveSessionState(sessionId, state) {
  const dir = getStateDir();
  fs.mkdirSync(dir, { recursive: true });
  const payload = {
    gate: state.gate === "off" ? "off" : "on",
    mode: VALID_MODES.has(state.mode) ? state.mode : "wish",
    hardGate: VALID_HARD_GATES.has(state.hardGate) ? state.hardGate : "destructive",
    approvedForTurn: Boolean(state.approvedForTurn),
    oneOffSkip: Boolean(state.oneOffSkip),
    updatedAt: Date.now(),
  };
  fs.writeFileSync(getSessionFilePath(sessionId), JSON.stringify(payload, null, 2), "utf8");
  return payload;
}

function stripDecorators(text) {
  return String(text || "")
    .trim()
    .replace(/^[\s"'`.,!?~。，！？、：:；;（）()【】[\]\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+/gu, "")
    .replace(/[\s"'`.,!?~。，！？、：:；;（）()【】[\]\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+$/gu, "")
    .toLowerCase();
}

const CONFIRM_TOKENS = new Set([
  "1",
  "ok",
  "okay",
  "yes",
  "y",
  "go ahead",
  "proceed",
  "do it",
  "approved",
  "confirm",
  "confirmed",
  "好",
  "好的",
  "对",
  "可以",
  "行",
  "执行",
  "开工",
  "确认",
]);

const CANCEL_TOKENS = new Set([
  "0",
  "no",
  "cancel",
  "stop",
  "abort",
  "never mind",
  "nevermind",
  "取消",
  "算了",
  "放弃",
  "不要了",
  "不用了",
]);

const ONE_OFF_SKIP_PATTERNS = [
  /直接做/,
  /不用确认/,
  /跳过确认/,
  /不要确认了/,
  /\bjust do it\b/i,
  /\bskip confirmation\b/i,
  /\bno need to confirm\b/i,
  /\bdon['’]t ask for confirmation\b/i,
  /\bgo ahead without confirming\b/i,
];

export function classifyPrompt(rawPrompt) {
  const trimmed = String(rawPrompt || "").trim();
  const normalized = stripDecorators(trimmed);

  // Explicit slash commands: /01 [arg]
  const slashMatch = trimmed.match(/^\/01(?:\s+([a-zA-Z_-]+))?\s*$/i);
  if (slashMatch) {
    const arg = (slashMatch[1] || "status").toLowerCase();
    if (arg === "status") return { type: "command", action: "status" };
    if (arg === "wish" || arg === "vibe") return { type: "command", action: "mode", mode: "wish" };
    if (arg === "dev" || arg === "developer" || arg === "programmer") {
      return { type: "command", action: "mode", mode: "dev" };
    }
    if (arg === "strict") return { type: "command", action: "mode", mode: "strict" };
    if (arg === "off" || arg === "disable") return { type: "command", action: "gate", gate: "off" };
    if (arg === "on" || arg === "enable") return { type: "command", action: "gate", gate: "on" };
  }

  // Natural language control commands (exact / standalone commands)
  if (/^(关闭确认模式|disable confirmation mode|turn off confirmation mode|confirmation mode off)$/i.test(normalized)) {
    return { type: "command", action: "gate", gate: "off" };
  }
  if (/^(开启确认模式|enable confirmation mode|turn on confirmation mode|confirmation mode on)$/i.test(normalized)) {
    return { type: "command", action: "gate", gate: "on" };
  }
  if (/^(切换许愿模式|许愿模式|wish mode|vibe mode)$/i.test(normalized)) {
    return { type: "command", action: "mode", mode: "wish" };
  }
  if (/^(切换程序员模式|切换开发模式|程序员模式|开发模式|dev mode|developer mode|programmer mode)$/i.test(normalized)) {
    return { type: "command", action: "mode", mode: "dev" };
  }
  if (/^(切换严格模式|严格模式|strict mode)$/i.test(normalized)) {
    return { type: "command", action: "mode", mode: "strict" };
  }

  // Pure confirm / cancel replies
  if (CONFIRM_TOKENS.has(normalized)) {
    return { type: "confirm" };
  }
  if (CANCEL_TOKENS.has(normalized)) {
    return { type: "cancel" };
  }

  // One-off skip inside a work prompt
  if (ONE_OFF_SKIP_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return { type: "one_off_skip" };
  }

  return { type: "normal" };
}

const DESTRUCTIVE_BASH_PATTERNS = [
  /(^|[;&|]\s*)rm\s+[^\n]*(-[a-zA-Z]*[rf][a-zA-Z]*|--recursive|--force)/i,
  /(^|[;&|]\s*)git\s+reset\s+--hard\b/i,
  /(^|[;&|]\s*)git\s+push\s+[^\n]*(--force\b|--force-with-lease\b|-f\b)/i,
  /(^|[;&|]\s*)git\s+clean\s+[^\n]*-[a-zA-Z]*[fd]/i,
  /(^|[;&|]\s*)git\s+checkout\s+--\s+\./i,
  /\bDROP\s+(TABLE|DATABASE|SCHEMA)\b/i,
  /\bTRUNCATE\s+TABLE\b/i,
  /\bDELETE\s+FROM\s+[`"\w.]+\s*(;|$)/i,
  /(^|[;&|]\s*)Remove-Item\b[^\n]*-(Recurse|Force)/i,
  /(^|[;&|]\s*)(del|erase)\s+[^\n]*\/[sq]/i,
  /(^|[;&|]\s*)(rd|rmdir)\s+[^\n]*\/s/i,
  /(^|[;&|]\s*)mkfs(\.[a-z0-9]+)?\b/i,
  /(^|[;&|]\s*)dd\s+if=/i,
];

const READ_ONLY_BASH_PREFIXES = [
  /^\s*(ls|dir|pwd|whoami|date|uname|which|where|cat|head|tail|less|more|wc|file|stat|find|fd|rg|grep|egrep|fgrep|awk|sed\s+-n|tree)\b/i,
  /^\s*git\s+(status|diff|log|show|branch|tag|rev-parse|ls-files|remote\s+-v)\b/i,
  /^\s*(Get-ChildItem|Get-Content|Select-String|Get-Item|Get-Location|Test-Path)\b/i,
  /^\s*(node|python|python3|npm|pnpm|yarn|cargo|go|rustc)\s+(-v|--version)\s*$/i,
];

export function isDestructiveCommand(command) {
  const cmd = String(command || "").trim();
  if (!cmd) return false;
  return DESTRUCTIVE_BASH_PATTERNS.some((pattern) => pattern.test(cmd));
}

export function isReadOnlyCommand(command) {
  const cmd = String(command || "").trim();
  if (!cmd) return true;
  if (isDestructiveCommand(cmd)) return false;
  // Disallow shell redirections or command chaining to mutating ops in strict read-only check
  if (/[>]|<<|\btee\b|\bchmod\b|\bchown\b|\bmv\b|\bcp\b|\brm\b|\bmkdir\b|\btouch\b/i.test(cmd)) {
    return false;
  }
  const segments = cmd.split(/\s*(?:&&|\|\||;|\|)\s*/).filter(Boolean);
  return segments.every((seg) => READ_ONLY_BASH_PREFIXES.some((pattern) => pattern.test(seg)));
}

export function readStdinJson() {
  try {
    const raw = fs.readFileSync(0, "utf8").trim();
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function formatBanner(state) {
  const gateText = state.gate === "on" ? "ON" : "OFF";
  return `[0/1 Gate: ${gateText} | mode=${state.mode} | hardGate=${state.hardGate}]`;
}
