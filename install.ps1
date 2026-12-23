<#
.SYNOPSIS
  Tell Me!!! 0 or 1 — One-Click Installer for Windows (PowerShell)

.EXAMPLE
  # Auto-detect installed US & China AI tools:
  irm https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.ps1 | iex

.EXAMPLE
  # Install for specific tools (DSH, Codex, MiniMax, WorkBuddy):
  $env:TELL_ME_TOOLS="dsh,codex,minimax,workbuddy"; irm https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main/install.ps1 | iex

.EXAMPLE
  # Run locally with flags:
  .\install.ps1 -Tool dsh,codex,minimax,workbuddy
#>
[CmdletBinding()]
param(
  [string]$Tool = "",
  [switch]$All,
  [switch]$Project,
  [switch]$Uninstall,
  [switch]$List,
  [switch]$DryRun,
  [string]$HomeDir = ""
)

$ErrorActionPreference = "Stop"

$SkillName = "tell-me-0-or-1"
$RawBase = if ($env:TELL_ME_RAW_BASE) { $env:TELL_ME_RAW_BASE.TrimEnd("/") } else { "https://raw.githubusercontent.com/tjh01a/tell-me-0-or-1/main" }
if (-not $HomeDir) {
  $HomeDir = if ($env:TELL_ME_HOME) { $env:TELL_ME_HOME } else { $HOME }
}
if (-not $Tool -and $env:TELL_ME_TOOLS) {
  $Tool = $env:TELL_ME_TOOLS
}
if (-not $Uninstall -and ($env:TELL_ME_UNINSTALL -eq "1" -or $env:TELL_ME_UNINSTALL -eq "true")) {
  $Uninstall = $true
}

$Registry = @(
  # China AI Tools
  @{ Id = "dsh";         Name = "DSH (DeepSeek Harness)";            Region = "CN"; Aliases = @("deepseek","deepseek-harness"); Detect = @(".dsh"); Global = @(".dsh\skills"); Project = @(".dsh\skills") }
  @{ Id = "workbuddy";   Name = "WorkBuddy (Tencent)";               Region = "CN"; Aliases = @("wb","tencent-workbuddy");      Detect = @(".workbuddy",".codebuddy"); Global = @(".workbuddy\skills",".codebuddy\skills"); Project = @(".workbuddy\skills",".codebuddy\skills") }
  @{ Id = "codebuddy";   Name = "CodeBuddy (Tencent)";               Region = "CN"; Aliases = @("cb","tencent-codebuddy");      Detect = @(".codebuddy"); Global = @(".codebuddy\skills"); Project = @(".codebuddy\skills") }
  @{ Id = "minimax";     Name = "MiniMax (MiniMax Code / Mini-Agent)"; Region = "CN"; Aliases = @("mmx","minimax-code","mini-agent"); Detect = @(".minimax"); Global = @(".minimax\skills"); Project = @(".minimax\skills") }
  @{ Id = "trae";        Name = "Trae (ByteDance Global)";           Region = "CN"; Aliases = @("trae-intl");                   Detect = @(".trae"); Global = @(".trae\skills"); Project = @(".trae\skills") }
  @{ Id = "trae-cn";     Name = "Trae CN (ByteDance China)";         Region = "CN"; Aliases = @("traecn");                      Detect = @(".trae-cn"); Global = @(".trae-cn\skills"); Project = @(".trae\skills") }
  @{ Id = "qoder";       Name = "Qoder (Alibaba)";                   Region = "CN"; Aliases = @("qoderwork");                   Detect = @(".qoder"); Global = @(".qoder\skills"); Project = @(".qoder\skills") }

  # US / Global AI Tools
  @{ Id = "claude";      Name = "Claude Code (Anthropic)";           Region = "US"; Aliases = @("claude-code","cc");            Detect = @(".claude"); Global = @(".claude\skills"); Project = @(".claude\skills") }
  @{ Id = "codex";       Name = "Codex (OpenAI)";                    Region = "US"; Aliases = @("openai-codex");                Detect = @(".codex"); Global = @(".codex\skills"); Project = @(".codex\skills") }
  @{ Id = "cursor";      Name = "Cursor";                            Region = "US"; Aliases = @("cursor-ide");                  Detect = @(".cursor"); Global = @(".cursor\skills"); Project = @(".cursor\skills") }
  @{ Id = "windsurf";    Name = "Windsurf (Codeium)";                Region = "US"; Aliases = @("codeium");                     Detect = @(".codeium\windsurf",".codeium"); Global = @(".codeium\windsurf\skills"); Project = @(".windsurf\skills") }
  @{ Id = "antigravity"; Name = "Antigravity / Gemini CLI (Google)"; Region = "US"; Aliases = @("agy","gemini","gemini-cli");   Detect = @(".gemini"); Global = @(".gemini\config\skills"); Project = @(".agent\skills") }
  @{ Id = "opencode";    Name = "OpenCode";                          Region = "US"; Aliases = @("oc");                          Detect = @(".config\opencode"); Global = @(".config\opencode\skills"); Project = @(".opencode\skills") }
  @{ Id = "cline";       Name = "Cline";                             Region = "US"; Aliases = @("cline-bot");                   Detect = @(".cline"); Global = @(".cline\skills"); Project = @(".cline\skills") }
  @{ Id = "roo";         Name = "Roo Code";                          Region = "US"; Aliases = @("roo-code","roocode");          Detect = @(".roo"); Global = @(".roo\skills"); Project = @(".roo\skills") }

  # Universal Standard
  @{ Id = "agents";      Name = "Universal Agent Skills (~/.agents/skills)"; Region = "ALL"; Aliases = @("universal","default"); Detect = @(".agents"); Global = @(".agents\skills"); Project = @(".agents\skills") }
)

function Find-Tool($Query) {
  $q = $Query.Trim().ToLowerInvariant()
  foreach ($item in $Registry) {
    if ($item.Id -eq $q -or $item.Aliases -contains $q) { return $item }
  }
  return $null
}

function Test-Detected($Item) {
  foreach ($d in $Item.Detect) {
    if (Test-Path (Join-Path $HomeDir $d)) { return $true }
  }
  return $false
}

if ($List) {
  Write-Host "Supported AI Tools (Tell Me!!! 0 or 1):`n"
  foreach ($item in $Registry) {
    $status = if (Test-Detected $item) { "detected" } else { "not found" }
    Write-Host ("  [{0,-3}] {1,-12} {2,-38} ({3})" -f $item.Region, $item.Id, $item.Name, $status)
  }
  return
}

# Resolve source skill directory (local repo if available, else download to temp)
$TmpDir = $null
$SrcDir = $null
$LocalCandidate = if ($PSScriptRoot) { Join-Path $PSScriptRoot "skills\$SkillName" } else { "" }

try {
  if ($LocalCandidate -and (Test-Path (Join-Path $LocalCandidate "SKILL.md"))) {
    $SrcDir = $LocalCandidate
  } elseif (-not $Uninstall -and -not $DryRun) {
    $TmpDir = Join-Path ([System.IO.Path]::GetTempPath()) ("tell-me-0-or-1-" + [Guid]::NewGuid().ToString("N"))
    $SrcDir = Join-Path $TmpDir $SkillName
    New-Item -ItemType Directory -Force -Path (Join-Path $SrcDir "references") | Out-Null
    Write-Host "Fetching $SkillName from $RawBase ..."
    Invoke-WebRequest -UseBasicParsing -Uri "$RawBase/skills/$SkillName/SKILL.md" -OutFile (Join-Path $SrcDir "SKILL.md")
    Invoke-WebRequest -UseBasicParsing -Uri "$RawBase/skills/$SkillName/references/edge-cases.md" -OutFile (Join-Path $SrcDir "references\edge-cases.md")
  }

  $Selected = @()
  $Explicit = $false

  if ($All) {
    $Selected = $Registry
    $Explicit = $true
  } elseif ($Tool) {
    $Explicit = $true
    foreach ($part in ($Tool -split ",")) {
      if (-not $part.Trim()) { continue }
      $found = Find-Tool $part
      if (-not $found) {
        throw "Unknown tool '$part'. Run with -List to see supported tool IDs."
      }
      if (-not ($Selected | Where-Object { $_.Id -eq $found.Id })) {
        $Selected += $found
      }
    }
  } else {
    foreach ($item in $Registry) {
      if (Test-Detected $item) { $Selected += $item }
    }
    if ($Selected.Count -eq 0) {
      Write-Host "No specific tool config dirs detected; falling back to universal ~/.agents/skills."
      $Selected = @(Find-Tool "agents")
    }
  }

  $BaseDir = if ($Project) { (Get-Location).Path } else { $HomeDir }
  $Seen = @{}
  $Count = 0

  foreach ($item in $Selected) {
    $relDirs = if ($Project) { $item.Project } else { $item.Global }
    foreach ($rel in $relDirs) {
      if (-not $Explicit -and -not $Project -and $relDirs.Count -gt 1) {
        $parent = Split-Path (Join-Path $BaseDir $rel) -Parent
        if (-not (Test-Path $parent)) { continue }
      }
      $target = Join-Path (Join-Path $BaseDir $rel) $SkillName
      $key = $target.ToLowerInvariant()
      if ($Seen.ContainsKey($key)) { continue }
      $Seen[$key] = $true

      if ($Uninstall) {
        if (Test-Path $target) {
          if (-not $DryRun) { Remove-Item -Recurse -Force $target }
          Write-Host "  [REMOVED]   $($item.Name) -> $target"
          $Count++
        } else {
          Write-Host "  [SKIPPED]   $($item.Name) -> $target (not installed)"
        }
      } else {
        if (-not $DryRun) {
          New-Item -ItemType Directory -Force -Path (Join-Path $target "references") | Out-Null
          Copy-Item -Force (Join-Path $SrcDir "SKILL.md") (Join-Path $target "SKILL.md")
          Copy-Item -Force (Join-Path $SrcDir "references\edge-cases.md") (Join-Path $target "references\edge-cases.md")
        }
        Write-Host "  [INSTALLED] $($item.Name) -> $target"
        $Count++
      }
    }
  }

  Write-Host ""
  if ($Uninstall) {
    Write-Host "Done ($Count removed)."
  } else {
    Write-Host "Done ($Count installed). Start a new chat and use /01 wish|dev|strict|status."
  }
} finally {
  if ($TmpDir -and (Test-Path $TmpDir)) {
    Remove-Item -Recurse -Force $TmpDir -ErrorAction SilentlyContinue
  }
}
