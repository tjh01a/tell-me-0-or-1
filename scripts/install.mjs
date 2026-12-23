#!/usr/bin/env node
/**
 * Tell Me!!! 0 or 1 — Universal One-Click Installer (US & China AI Tools)
 *
 * Usage:
 *   node scripts/install.mjs                                  # Auto-detect installed tools (fallback: ~/.agents/skills)
 *   node scripts/install.mjs --list                           # List all supported tools & detection status
 *   node scripts/install.mjs --tool dsh,codex,minimax,workbuddy
 *   node scripts/install.mjs --all                            # Install to all supported tools
 *   node scripts/install.mjs --project --tool dsh,claude      # Install into current project directory
 *   node scripts/install.mjs --uninstall [--tool ...]         # Uninstall tell-me-0-or-1
 *   node scripts/install.mjs --dry-run                        # Preview without writing files
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SOURCE_SKILL_DIR = path.join(ROOT, "skills", "tell-me-0-or-1");
const SKILL_NAME = "tell-me-0-or-1";

export const TOOL_REGISTRY = [
  // --- China AI Coding Tools ---
  {
    id: "dsh",
    name: "DSH (DeepSeek Harness)",
    region: "cn",
    aliases: ["deepseek", "deepseek-harness"],
    detectDirs: [".dsh"],
    globalDirs: [".dsh/skills"],
    projectDirs: [".dsh/skills"],
  },
  {
    id: "workbuddy",
    name: "WorkBuddy (Tencent)",
    region: "cn",
    aliases: ["wb", "tencent-workbuddy"],
    detectDirs: [".workbuddy", ".codebuddy"],
    globalDirs: [".workbuddy/skills", ".codebuddy/skills"],
    projectDirs: [".workbuddy/skills", ".codebuddy/skills"],
  },
  {
    id: "codebuddy",
    name: "CodeBuddy (Tencent)",
    region: "cn",
    aliases: ["cb", "tencent-codebuddy"],
    detectDirs: [".codebuddy"],
    globalDirs: [".codebuddy/skills"],
    projectDirs: [".codebuddy/skills"],
  },
  {
    id: "minimax",
    name: "MiniMax (MiniMax Code / Mini-Agent)",
    region: "cn",
    aliases: ["mmx", "minimax-code", "mini-agent"],
    detectDirs: [".minimax"],
    globalDirs: [".minimax/skills"],
    projectDirs: [".minimax/skills"],
  },
  {
    id: "trae",
    name: "Trae (ByteDance Global)",
    region: "cn",
    aliases: ["trae-intl"],
    detectDirs: [".trae"],
    globalDirs: [".trae/skills"],
    projectDirs: [".trae/skills"],
  },
  {
    id: "trae-cn",
    name: "Trae CN (ByteDance China)",
    region: "cn",
    aliases: ["traecn"],
    detectDirs: [".trae-cn"],
    globalDirs: [".trae-cn/skills"],
    projectDirs: [".trae/skills"],
  },
  {
    id: "qoder",
    name: "Qoder (Alibaba)",
    region: "cn",
    aliases: ["qoderwork"],
    detectDirs: [".qoder"],
    globalDirs: [".qoder/skills"],
    projectDirs: [".qoder/skills"],
  },

  // --- US / Global AI Coding Tools ---
  {
    id: "claude",
    name: "Claude Code (Anthropic)",
    region: "us",
    aliases: ["claude-code", "cc"],
    detectDirs: [".claude"],
    globalDirs: [".claude/skills"],
    projectDirs: [".claude/skills"],
  },
  {
    id: "codex",
    name: "Codex (OpenAI)",
    region: "us",
    aliases: ["openai-codex"],
    detectDirs: [".codex"],
    globalDirs: [".codex/skills"],
    projectDirs: [".codex/skills"],
  },
  {
    id: "cursor",
    name: "Cursor",
    region: "us",
    aliases: ["cursor-ide"],
    detectDirs: [".cursor"],
    globalDirs: [".cursor/skills"],
    projectDirs: [".cursor/skills"],
  },
  {
    id: "windsurf",
    name: "Windsurf (Codeium)",
    region: "us",
    aliases: ["codeium"],
    detectDirs: [".codeium/windsurf", ".codeium"],
    globalDirs: [".codeium/windsurf/skills"],
    projectDirs: [".windsurf/skills"],
  },
  {
    id: "antigravity",
    name: "Antigravity / Gemini CLI (Google)",
    region: "us",
    aliases: ["agy", "gemini", "gemini-cli"],
    detectDirs: [".gemini"],
    globalDirs: [".gemini/config/skills"],
    projectDirs: [".agent/skills"],
  },
  {
    id: "opencode",
    name: "OpenCode",
    region: "us",
    aliases: ["oc"],
    detectDirs: [".config/opencode"],
    globalDirs: [".config/opencode/skills"],
    projectDirs: [".opencode/skills"],
  },
  {
    id: "cline",
    name: "Cline",
    region: "us",
    aliases: ["cline-bot"],
    detectDirs: [".cline"],
    globalDirs: [".cline/skills"],
    projectDirs: [".cline/skills"],
  },
  {
    id: "roo",
    name: "Roo Code",
    region: "us",
    aliases: ["roo-code", "roocode"],
    detectDirs: [".roo"],
    globalDirs: [".roo/skills"],
    projectDirs: [".roo/skills"],
  },

  // --- Universal Standard ---
  {
    id: "agents",
    name: "Universal Agent Skills (~/.agents/skills)",
    region: "universal",
    aliases: ["universal", "default"],
    detectDirs: [".agents"],
    globalDirs: [".agents/skills"],
    projectDirs: [".agents/skills"],
  },
];

export function findTool(query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return null;
  return (
    TOOL_REGISTRY.find(
      (t) => t.id === q || t.aliases.includes(q)
    ) || null
  );
}

export function detectInstalledTools(homeDir) {
  return TOOL_REGISTRY.filter((tool) =>
    tool.detectDirs.some((rel) => fs.existsSync(path.join(homeDir, rel)))
  );
}

function copyDirRecursive(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dst = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(src, dst);
    } else if (entry.isFile()) {
      fs.copyFileSync(src, dst);
    }
  }
}

export function parseArgs(argv) {
  const opts = {
    list: false,
    all: false,
    project: false,
    uninstall: false,
    dryRun: false,
    help: false,
    tools: [],
    homeDir: process.env.TELL_ME_HOME || os.homedir(),
    projectDir: process.cwd(),
  };

  if (process.env.TELL_ME_TOOLS) {
    opts.tools.push(
      ...process.env.TELL_ME_TOOLS.split(",").map((s) => s.trim()).filter(Boolean)
    );
  }
  if (process.env.TELL_ME_UNINSTALL === "1" || process.env.TELL_ME_UNINSTALL === "true") {
    opts.uninstall = true;
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--list" || arg === "-l") opts.list = true;
    else if (arg === "--all" || arg === "-a") opts.all = true;
    else if (arg === "--project" || arg === "-p") opts.project = true;
    else if (arg === "--uninstall" || arg === "-u") opts.uninstall = true;
    else if (arg === "--dry-run" || arg === "-n") opts.dryRun = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
    else if (arg === "--home" && argv[i + 1]) opts.homeDir = path.resolve(argv[++i]);
    else if (arg === "--cwd" && argv[i + 1]) opts.projectDir = path.resolve(argv[++i]);
    else if ((arg === "--tool" || arg === "--tools" || arg === "-t") && argv[i + 1]) {
      opts.tools.push(
        ...argv[++i].split(",").map((s) => s.trim()).filter(Boolean)
      );
    } else if (arg.startsWith("--tool=")) {
      opts.tools.push(
        ...arg.slice(7).split(",").map((s) => s.trim()).filter(Boolean)
      );
    }
  }
  return opts;
}

function printHelp() {
  console.log(`Tell Me!!! 0 or 1 — Universal Installer

Usage:
  node scripts/install.mjs [options]

Options:
  --list, -l                 List all supported US & China AI tools and detection status
  --tool, -t <a,b,c>         Install/uninstall for specific tools (e.g. dsh,codex,minimax,workbuddy)
  --all, -a                  Install/uninstall for every supported tool
  --project, -p              Install into project directory instead of global $HOME
  --uninstall, -u            Remove tell-me-0-or-1 from target directories
  --dry-run, -n              Show target directories without modifying files
  --home <dir>               Override home directory (useful for testing)
  --help, -h                 Show this help
`);
}

export function resolveTargets(opts) {
  let selected = [];
  let fallbackUsed = false;

  if (opts.all) {
    selected = [...TOOL_REGISTRY];
  } else if (opts.tools.length > 0) {
    const unknown = [];
    for (const name of opts.tools) {
      const found = findTool(name);
      if (!found) unknown.push(name);
      else if (!selected.some((t) => t.id === found.id)) selected.push(found);
    }
    if (unknown.length > 0) {
      throw new Error(
        `Unknown tool(s): ${unknown.join(", ")}. Run with --list to see supported IDs.`
      );
    }
  } else {
    selected = detectInstalledTools(opts.homeDir);
    if (selected.length === 0) {
      fallbackUsed = true;
      selected = [findTool("agents")];
    }
  }

  const baseDir = opts.project ? opts.projectDir : opts.homeDir;
  const seenPaths = new Set();
  const targets = [];

  for (const tool of selected) {
    const relDirs = opts.project ? tool.projectDirs : tool.globalDirs;
    for (const rel of relDirs) {
      // For multi-dir tools like workbuddy during auto-detect, only write to dirs whose parent exists
      // unless explicitly requested via --tool or --all.
      if (!opts.all && opts.tools.length === 0 && !opts.project && relDirs.length > 1) {
        const parentDir = path.dirname(path.join(baseDir, rel));
        if (!fs.existsSync(parentDir)) continue;
      }
      const targetDir = path.join(baseDir, rel, SKILL_NAME);
      const norm = path.resolve(targetDir).toLowerCase();
      if (seenPaths.has(norm)) continue;
      seenPaths.add(norm);
      targets.push({ tool, targetDir });
    }
  }

  return { selected, targets, fallbackUsed };
}

export function runCli(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);

  if (opts.help) {
    printHelp();
    return 0;
  }

  if (opts.list) {
    console.log("Supported AI Tools (Tell Me!!! 0 or 1):\n");
    for (const group of [
      { label: "China Tools", region: "cn" },
      { label: "US / Global Tools", region: "us" },
      { label: "Universal Standard", region: "universal" },
    ]) {
      console.log(`[${group.label}]`);
      for (const t of TOOL_REGISTRY.filter((x) => x.region === group.region)) {
        const detected = t.detectDirs.some((d) => fs.existsSync(path.join(opts.homeDir, d)));
        const tag = detected ? "detected" : "not found";
        console.log(
          `  ${t.id.padEnd(13)} ${t.name.padEnd(36)} ${t.globalDirs.join(", ").padEnd(38)} (${tag})`
        );
      }
      console.log("");
    }
    return 0;
  }

  if (!opts.uninstall && !fs.existsSync(path.join(SOURCE_SKILL_DIR, "SKILL.md"))) {
    console.error(`Source skill not found at: ${SOURCE_SKILL_DIR}`);
    return 1;
  }

  const { targets, fallbackUsed } = resolveTargets(opts);

  if (fallbackUsed && !opts.uninstall) {
    console.log("No specific tool config dirs detected; installing to universal ~/.agents/skills.");
  }

  const action = opts.uninstall ? "Uninstall" : "Install";
  console.log(`${action} tell-me-0-or-1 (${opts.project ? "project" : "global"})${opts.dryRun ? " [DRY RUN]" : ""}:\n`);

  let count = 0;
  for (const { tool, targetDir } of targets) {
    if (opts.uninstall) {
      const exists = fs.existsSync(targetDir);
      if (!opts.dryRun && exists) {
        fs.rmSync(targetDir, { recursive: true, force: true });
      }
      console.log(`  [${exists ? "REMOVED" : "SKIPPED"}] ${tool.name} -> ${targetDir}`);
      if (exists) count += 1;
    } else {
      if (!opts.dryRun) {
        copyDirRecursive(SOURCE_SKILL_DIR, targetDir);
      }
      console.log(`  [INSTALLED] ${tool.name} -> ${targetDir}`);
      count += 1;
    }
  }

  console.log(`\nDone (${count} ${opts.uninstall ? "removed" : "installed"}).`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  try {
    process.exit(runCli());
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
