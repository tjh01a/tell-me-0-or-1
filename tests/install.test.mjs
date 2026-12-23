import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const INSTALL_MJS = path.join(ROOT, "scripts", "install.mjs");

function makeTmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "tell-me-0-or-1-install-"));
}

function runInstaller(args, extraEnv = {}) {
  return spawnSync(process.execPath, [INSTALL_MJS, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...extraEnv },
  });
}

test("Auto-detect installs only to detected tool directories (no junk folders)", () => {
  const fakeHome = makeTmpDir();
  fs.mkdirSync(path.join(fakeHome, ".dsh"), { recursive: true });
  fs.mkdirSync(path.join(fakeHome, ".codex"), { recursive: true });
  fs.mkdirSync(path.join(fakeHome, ".minimax"), { recursive: true });
  fs.mkdirSync(path.join(fakeHome, ".codebuddy"), { recursive: true });

  const res = runInstaller(["--home", fakeHome]);
  assert.equal(res.status, 0, res.stderr);

  assert.ok(fs.existsSync(path.join(fakeHome, ".dsh", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeHome, ".dsh", "skills", "tell-me-0-or-1", "references", "edge-cases.md")));
  assert.ok(fs.existsSync(path.join(fakeHome, ".codex", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeHome, ".minimax", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeHome, ".codebuddy", "skills", "tell-me-0-or-1", "SKILL.md")));

  // Should NOT create folders for undetected tools
  assert.equal(fs.existsSync(path.join(fakeHome, ".cursor")), false);
  assert.equal(fs.existsSync(path.join(fakeHome, ".workbuddy")), false);
});

test("Fallback installs to ~/.agents/skills when no tool directory exists", () => {
  const fakeHome = makeTmpDir();
  const res = runInstaller(["--home", fakeHome]);
  assert.equal(res.status, 0, res.stderr);
  assert.ok(fs.existsSync(path.join(fakeHome, ".agents", "skills", "tell-me-0-or-1", "SKILL.md")));
});

test("Explicit --tool supports dsh, codex, minimax, workbuddy, aliases, and clean uninstall", () => {
  const fakeHome = makeTmpDir();
  const res = runInstaller(["--home", fakeHome, "--tool", "dsh,codex,minimax,workbuddy,codebuddy,agy"]);
  assert.equal(res.status, 0, res.stderr);

  assert.ok(fs.existsSync(path.join(fakeHome, ".dsh", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeHome, ".codex", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeHome, ".minimax", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeHome, ".workbuddy", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeHome, ".codebuddy", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeHome, ".gemini", "config", "skills", "tell-me-0-or-1", "SKILL.md")));

  // Uninstall removes cleanly
  const rmRes = runInstaller(["--home", fakeHome, "--uninstall", "--tool", "dsh,minimax"]);
  assert.equal(rmRes.status, 0, rmRes.stderr);
  assert.equal(fs.existsSync(path.join(fakeHome, ".dsh", "skills", "tell-me-0-or-1")), false);
  assert.equal(fs.existsSync(path.join(fakeHome, ".minimax", "skills", "tell-me-0-or-1")), false);
  assert.ok(fs.existsSync(path.join(fakeHome, ".codex", "skills", "tell-me-0-or-1", "SKILL.md")));
});

test("Project mode installs into workspace relative paths", () => {
  const fakeProject = makeTmpDir();
  const res = runInstaller(["--project", "--cwd", fakeProject, "--tool", "dsh,claude,workbuddy"]);
  assert.equal(res.status, 0, res.stderr);

  assert.ok(fs.existsSync(path.join(fakeProject, ".dsh", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeProject, ".claude", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeProject, ".workbuddy", "skills", "tell-me-0-or-1", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(fakeProject, ".codebuddy", "skills", "tell-me-0-or-1", "SKILL.md")));
});

test("Unknown tool ID exits non-zero with helpful error", () => {
  const fakeHome = makeTmpDir();
  const res = runInstaller(["--home", fakeHome, "--tool", "nonexistent-ide"]);
  assert.notEqual(res.status, 0);
  assert.match(res.stderr, /Unknown tool/i);
});
