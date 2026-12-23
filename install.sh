#!/usr/bin/env bash
# Tell Me!!! 0 or 1 — One-Click Installer for macOS & Linux
#
# Quick install (auto-detect installed AI tools):
#   curl -fsSL https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.sh | bash
#
# Install for specific tools (US & China):
#   curl -fsSL https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.sh | bash -s -- --tool dsh,codex,minimax,workbuddy
#
# Supported tools:
#   China:  dsh, workbuddy, codebuddy, minimax, trae, trae-cn, qoder
#   US:     claude, codex, cursor, windsurf, antigravity, opencode, cline, roo
#   Shared: agents (~/.agents/skills)

set -euo pipefail

SKILL_NAME="tell-me-0-or-1"
RAW_BASE="${TELL_ME_RAW_BASE:-https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main}"
HOME_DIR="${TELL_ME_HOME:-$HOME}"
PROJECT_MODE=0
ALL_MODE=0
UNINSTALL_MODE=0
LIST_MODE=0
DRY_RUN=0
TOOLS_CSV="${TELL_ME_TOOLS:-}"

usage() {
  cat <<'EOF'
Tell Me!!! 0 or 1 — One-Click Installer (macOS / Linux)

Usage:
  install.sh [options]

Options:
  --tool, -t <a,b,c>   Install for specific tools (e.g. dsh,codex,minimax,workbuddy)
  --all, -a            Install for all supported tools
  --project, -p        Install into current project directory instead of $HOME
  --uninstall, -u      Uninstall tell-me-0-or-1 from target tools
  --list, -l           List all supported tools and local detection status
  --dry-run, -n        Preview target paths without modifying files
  --help, -h           Show help

Environment overrides:
  TELL_ME_TOOLS        Comma-separated tool IDs (same as --tool)
  TELL_ME_RAW_BASE     Custom raw mirror URL (useful in China)
  TELL_ME_HOME         Override home directory
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --tool|-t) TOOLS_CSV="${TOOLS_CSV:+$TOOLS_CSV,}$2"; shift 2 ;;
    --tool=*)  TOOLS_CSV="${TOOLS_CSV:+$TOOLS_CSV,}${1#*=}"; shift ;;
    --all|-a) ALL_MODE=1; shift ;;
    --project|-p) PROJECT_MODE=1; shift ;;
    --uninstall|-u) UNINSTALL_MODE=1; shift ;;
    --list|-l) LIST_MODE=1; shift ;;
    --dry-run|-n) DRY_RUN=1; shift ;;
    --help|-h) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage; exit 1 ;;
  esac
done

ALL_TOOLS="dsh workbuddy codebuddy minimax trae trae-cn qoder claude codex cursor windsurf antigravity opencode cline roo agents"

normalize_tool() {
  case "$(printf '%s' "$1" | tr '[:upper:]' '[:lower:]')" in
    dsh|deepseek|deepseek-harness) echo "dsh" ;;
    workbuddy|wb|tencent-workbuddy) echo "workbuddy" ;;
    codebuddy|cb|tencent-codebuddy) echo "codebuddy" ;;
    minimax|mmx|minimax-code|mini-agent) echo "minimax" ;;
    trae|trae-intl) echo "trae" ;;
    trae-cn|traecn) echo "trae-cn" ;;
    qoder|qoderwork) echo "qoder" ;;
    claude|claude-code|cc) echo "claude" ;;
    codex|openai-codex) echo "codex" ;;
    cursor|cursor-ide) echo "cursor" ;;
    windsurf|codeium) echo "windsurf" ;;
    antigravity|agy|gemini|gemini-cli) echo "antigravity" ;;
    opencode|oc) echo "opencode" ;;
    cline|cline-bot) echo "cline" ;;
    roo|roo-code|roocode) echo "roo" ;;
    agents|universal|default) echo "agents" ;;
    *) echo "" ;;
  esac
}

tool_label() {
  case "$1" in
    dsh) echo "DSH (DeepSeek Harness)" ;;
    workbuddy) echo "WorkBuddy (Tencent)" ;;
    codebuddy) echo "CodeBuddy (Tencent)" ;;
    minimax) echo "MiniMax (MiniMax Code / Mini-Agent)" ;;
    trae) echo "Trae (ByteDance Global)" ;;
    trae-cn) echo "Trae CN (ByteDance China)" ;;
    qoder) echo "Qoder (Alibaba)" ;;
    claude) echo "Claude Code (Anthropic)" ;;
    codex) echo "Codex (OpenAI)" ;;
    cursor) echo "Cursor" ;;
    windsurf) echo "Windsurf (Codeium)" ;;
    antigravity) echo "Antigravity / Gemini CLI (Google)" ;;
    opencode) echo "OpenCode" ;;
    cline) echo "Cline" ;;
    roo) echo "Roo Code" ;;
    agents) echo "Universal Agent Skills (~/.agents/skills)" ;;
  esac
}

tool_detect_dirs() {
  case "$1" in
    dsh) echo ".dsh" ;;
    workbuddy) echo ".workbuddy .codebuddy" ;;
    codebuddy) echo ".codebuddy" ;;
    minimax) echo ".minimax" ;;
    trae) echo ".trae" ;;
    trae-cn) echo ".trae-cn" ;;
    qoder) echo ".qoder" ;;
    claude) echo ".claude" ;;
    codex) echo ".codex" ;;
    cursor) echo ".cursor" ;;
    windsurf) echo ".codeium/windsurf .codeium" ;;
    antigravity) echo ".gemini" ;;
    opencode) echo ".config/opencode" ;;
    cline) echo ".cline" ;;
    roo) echo ".roo" ;;
    agents) echo ".agents" ;;
  esac
}

tool_skill_dirs() {
  local tool="$1"
  if [ "$PROJECT_MODE" -eq 1 ]; then
    case "$tool" in
      windsurf) echo ".windsurf/skills" ;;
      antigravity) echo ".agent/skills" ;;
      opencode) echo ".opencode/skills" ;;
      trae-cn) echo ".trae/skills" ;;
      workbuddy) echo ".workbuddy/skills .codebuddy/skills" ;;
      *) echo ".$tool/skills" ;;
    esac
  else
    case "$tool" in
      workbuddy) echo ".workbuddy/skills .codebuddy/skills" ;;
      windsurf) echo ".codeium/windsurf/skills" ;;
      antigravity) echo ".gemini/config/skills" ;;
      opencode) echo ".config/opencode/skills" ;;
      *) echo ".$tool/skills" ;;
    esac
  fi
}

is_detected() {
  for d in $(tool_detect_dirs "$1"); do
    if [ -d "$HOME_DIR/$d" ]; then
      return 0
    fi
  done
  return 1
}

if [ "$LIST_MODE" -eq 1 ]; then
  echo "Supported AI Tools (Tell Me!!! 0 or 1):"
  echo ""
  for t in $ALL_TOOLS; do
    status="not found"
    if is_detected "$t"; then status="detected"; fi
    printf "  %-13s %-38s (%s)\n" "$t" "$(tool_label "$t")" "$status"
  done
  exit 0
fi

# Resolve source files (local repo if present, else fetch to temp dir)
TMP_DIR=""
cleanup() { [ -n "$TMP_DIR" ] && rm -rf "$TMP_DIR"; }
trap cleanup EXIT

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || pwd)"
SRC_DIR=""
if [ -f "$SCRIPT_DIR/skills/$SKILL_NAME/SKILL.md" ]; then
  SRC_DIR="$SCRIPT_DIR/skills/$SKILL_NAME"
elif [ "$UNINSTALL_MODE" -eq 0 ] && [ "$DRY_RUN" -eq 0 ]; then
  TMP_DIR="$(mktemp -d)"
  SRC_DIR="$TMP_DIR/$SKILL_NAME"
  mkdir -p "$SRC_DIR/references"
  echo "Fetching $SKILL_NAME from $RAW_BASE ..."
  curl -fsSL "$RAW_BASE/skills/$SKILL_NAME/SKILL.md" -o "$SRC_DIR/SKILL.md"
  curl -fsSL "$RAW_BASE/skills/$SKILL_NAME/references/edge-cases.md" -o "$SRC_DIR/references/edge-cases.md"
fi

SELECTED=""
EXPLICIT=0
if [ "$ALL_MODE" -eq 1 ]; then
  SELECTED="$ALL_TOOLS"
  EXPLICIT=1
elif [ -n "$TOOLS_CSV" ]; then
  EXPLICIT=1
  IFS=',' read -r -a RAW_LIST <<< "$TOOLS_CSV"
  for item in "${RAW_LIST[@]}"; do
    norm="$(normalize_tool "$item")"
    if [ -z "$norm" ]; then
      echo "Error: Unknown tool '$item'. Run with --list to see supported tools." >&2
      exit 1
    fi
    SELECTED="$SELECTED $norm"
  done
else
  for t in $ALL_TOOLS; do
    if is_detected "$t"; then
      SELECTED="$SELECTED $t"
    fi
  done
  if [ -z "$SELECTED" ]; then
    echo "No specific tool config dirs detected; falling back to universal ~/.agents/skills."
    SELECTED="agents"
  fi
fi

BASE_DIR="$HOME_DIR"
[ "$PROJECT_MODE" -eq 1 ] && BASE_DIR="$(pwd)"

SEEN="|"
COUNT=0

for tool in $SELECTED; do
  dirs="$(tool_skill_dirs "$tool")"
  dir_count="$(printf '%s\n' "$dirs" | wc -w | tr -d ' ')"
  for rel in $dirs; do
    if [ "$EXPLICIT" -eq 0 ] && [ "$PROJECT_MODE" -eq 0 ] && [ "$dir_count" -gt 1 ]; then
      parent_dir="$(dirname "$BASE_DIR/$rel")"
      [ -d "$parent_dir" ] || continue
    fi
    target="$BASE_DIR/$rel/$SKILL_NAME"
    case "$SEEN" in
      *"|$target|"*) continue ;;
    esac
    SEEN="${SEEN}${target}|"

    if [ "$UNINSTALL_MODE" -eq 1 ]; then
      if [ -d "$target" ]; then
        [ "$DRY_RUN" -eq 0 ] && rm -rf "$target"
        echo "  [REMOVED]   $(tool_label "$tool") -> $target"
        COUNT=$((COUNT + 1))
      else
        echo "  [SKIPPED]   $(tool_label "$tool") -> $target (not installed)"
      fi
    else
      if [ "$DRY_RUN" -eq 0 ]; then
        mkdir -p "$target/references"
        cp -f "$SRC_DIR/SKILL.md" "$target/SKILL.md"
        cp -f "$SRC_DIR/references/edge-cases.md" "$target/references/edge-cases.md"
      fi
      echo "  [INSTALLED] $(tool_label "$tool") -> $target"
      COUNT=$((COUNT + 1))
    fi
  done
done

echo ""
if [ "$UNINSTALL_MODE" -eq 1 ]; then
  echo "Done ($COUNT removed)."
else
  echo "Done ($COUNT installed). Start a new chat and use /01 wish|dev|strict|status."
fi
