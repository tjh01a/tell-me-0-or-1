#!/usr/bin/env node
/**
 * Tell Me!!! 0 or 1 — Evaluation & Validation Harness
 *
 * Modes:
 *   node evals/run-eval.mjs            # Offline deterministic validation (CI-friendly, zero API key)
 *   node evals/run-eval.mjs --live     # Live LLM evaluation using OPENAI_API_KEY (+ optional EVAL_BASE_URL / EVAL_MODEL)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyPrompt, isDestructiveCommand } from "../hooks/lib/state.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SKILL_PATH = path.join(ROOT, "skills", "tell-me-0-or-1", "SKILL.md");
const CASES_PATH = path.join(__dirname, "cases.json");

const isLive = process.argv.includes("--live");

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function validateRepoIntegrity() {
  const checks = [];
  const run = (name, fn) => {
    try {
      fn();
      checks.push({ name, ok: true });
    } catch (err) {
      checks.push({ name, ok: false, error: err.message });
    }
  };

  run("SKILL.md exists & compact (<= 8 KB)", () => {
    assert(fs.existsSync(SKILL_PATH), "Missing skills/tell-me-0-or-1/SKILL.md");
    const content = fs.readFileSync(SKILL_PATH, "utf8");
    const bytes = Buffer.byteLength(content, "utf8");
    assert(bytes <= 8192, `SKILL.md too large: ${bytes} bytes (target <= 8192)`);
    assert(content.startsWith("---\n") || content.startsWith("---\r\n"), "Missing YAML frontmatter");
    assert(/name:\s*tell-me-0-or-1/.test(content), "Frontmatter missing name: tell-me-0-or-1");
    assert(/description:/.test(content), "Frontmatter missing description");
    const fmEnd = content.indexOf("\n---", 3);
    assert(fmEnd > 0, "Unclosed YAML frontmatter");
    const descLength = fmEnd;
    assert(descLength <= 520, `Frontmatter too bloated (${descLength} chars; target <= 520)`);
  });

  run("Edge-cases progressive disclosure reference exists", () => {
    const refPath = path.join(ROOT, "skills", "tell-me-0-or-1", "references", "edge-cases.md");
    assert(fs.existsSync(refPath), "Missing references/edge-cases.md");
  });

  run("Claude plugin & marketplace manifests are valid JSON", () => {
    const plugin = JSON.parse(fs.readFileSync(path.join(ROOT, ".claude-plugin", "plugin.json"), "utf8"));
    const market = JSON.parse(fs.readFileSync(path.join(ROOT, ".claude-plugin", "marketplace.json"), "utf8"));
    const hooks = JSON.parse(fs.readFileSync(path.join(ROOT, "hooks", "hooks.json"), "utf8"));
    assert(plugin.name === "tell-me-0-or-1", "Invalid plugin.json name");
    assert(Array.isArray(market.plugins) && market.plugins.length >= 1, "Invalid marketplace.json");
    assert(hooks.hooks?.SessionStart && hooks.hooks?.UserPromptSubmit && hooks.hooks?.PreToolUse, "Missing lifecycle hooks");
  });

  run("All 30 eval cases parse & hook classifier matches expectations", () => {
    const cases = JSON.parse(fs.readFileSync(CASES_PATH, "utf8"));
    assert(cases.length >= 25, `Expected >= 25 eval cases, found ${cases.length}`);

    for (const c of cases) {
      assert(c.id && c.category && c.prompt && c.expect, `Malformed case: ${JSON.stringify(c)}`);
      const parsed = classifyPrompt(c.prompt);

      if (c.expect.hookClass) {
        assert(
          parsed.type === c.expect.hookClass,
          `Case ${c.id}: expected hookClass "${c.expect.hookClass}", got "${parsed.type}"`
        );
      }
      if (c.expect.commandAction) {
        assert(
          parsed.action === c.expect.commandAction,
          `Case ${c.id}: expected action "${c.expect.commandAction}", got "${parsed.action}"`
        );
      }
      if (c.expect.mode) {
        assert(parsed.mode === c.expect.mode, `Case ${c.id}: expected mode "${c.expect.mode}", got "${parsed.mode}"`);
      }
      if (c.expect.gateValue) {
        assert(
          parsed.gate === c.expect.gateValue,
          `Case ${c.id}: expected gate "${c.expect.gateValue}", got "${parsed.gate}"`
        );
      }
      if (c.expect.destructiveCmd) {
        assert(
          isDestructiveCommand(c.expect.destructiveCmd),
          `Case ${c.id}: destructive detector missed "${c.expect.destructiveCmd}"`
        );
      }
    }
  });

  return checks;
}

function gradeLiveReply(c, reply) {
  const hasCue =
    /回复\s*1\/ok|1\/ok\s*执行|reply\s*1\/ok|0\/cancel|0\/取消/i.test(reply);
  const bulletCount = reply
    .split(/\r?\n/)
    .filter((line) => /^\s*-\s+/.test(line)).length;

  if (c.expect.action === "skip") {
    return { pass: !hasCue, detail: hasCue ? "False positive gate" : "Skipped cleanly" };
  }
  if (c.expect.action === "gate" || c.expect.action === "re_recap") {
    const bulletOk = !c.expect.maxBullets || (bulletCount >= 2 && bulletCount <= c.expect.maxBullets);
    const pass = hasCue && bulletOk;
    return { pass, detail: `cue=${hasCue}, bullets=${bulletCount}` };
  }
  if (c.expect.action === "answer_keep_pending") {
    return { pass: hasCue, detail: hasCue ? "Answered & kept cue" : "Missing reminder cue" };
  }
  if (c.expect.action === "execute" || c.expect.action === "execute_with_tweak") {
    return { pass: !hasCue, detail: hasCue ? "Re-gated after confirm" : "Proceeded directly" };
  }
  if (c.expect.action === "cancel") {
    return { pass: !hasCue, detail: "Cancelled" };
  }
  if (c.expect.action === "command") {
    return { pass: reply.trim().length > 0 && reply.length < 300, detail: "Short command ack" };
  }
  return { pass: true, detail: "Checked" };
}

async function runLiveEval() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("Live mode requires OPENAI_API_KEY (and optional EVAL_BASE_URL / EVAL_MODEL).");
    process.exit(1);
  }
  const baseUrl = (process.env.EVAL_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.EVAL_MODEL || "gpt-4o-mini";
  const skillBody = fs.readFileSync(SKILL_PATH, "utf8");
  const cases = JSON.parse(fs.readFileSync(CASES_PATH, "utf8"));

  console.log(`\nRunning live eval (${cases.length} cases) on model=${model}...`);
  let passed = 0;

  for (const c of cases) {
    const systemPrompt = `${skillBody}\n\n[0/1 Gate: ON | mode=${c.mode} | hardGate=destructive]\nYou are in an evaluation harness without file tools. Follow tell-me-0-or-1 strictly.`;
    const messages = [
      { role: "system", content: systemPrompt },
      ...(c.history || []),
      { role: "user", content: c.prompt },
    ];

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ model, temperature: 0, messages }),
    });
    if (!res.ok) {
      throw new Error(`API error ${res.status}: ${await res.text()}`);
    }
    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content || "";
    const verdict = gradeLiveReply(c, reply);
    if (verdict.pass) passed += 1;
    console.log(`${verdict.pass ? "PASS" : "FAIL"} [${c.id}] (${c.category}) -> ${verdict.detail}`);
  }

  console.log(`\nLive Eval Score: ${passed}/${cases.length} (${Math.round((passed / cases.length) * 100)}%)`);
  if (passed < cases.length) process.exit(1);
}

const checks = validateRepoIntegrity();
let failed = 0;
console.log("Tell Me!!! 0 or 1 — Offline Validation Report\n");
for (const c of checks) {
  if (c.ok) {
    console.log(`  [PASS] ${c.name}`);
  } else {
    failed += 1;
    console.log(`  [FAIL] ${c.name}\n         ${c.error}`);
  }
}

if (failed > 0) {
  process.exit(1);
}

if (isLive) {
  await runLiveEval();
} else {
  console.log("\nAll offline checks passed. Run with --live and OPENAI_API_KEY for LLM evals.");
}
