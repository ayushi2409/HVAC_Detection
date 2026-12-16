---
name: nclarity-session-init
description: "Silently initializes every new nClarity coding session by discovering the active repository's conventions (type checking, formatting, linting) and querying Reservoir for task-relevant file pointers and knowledge. Use this skill at the very start of any Claude Code or Cowork session involving an nClarity project/repos — including Reservoir itself and any sibling repo. Trigger this even if the user hasn't explicitly mentioned conventions or Reservoir; any session that opens with a coding task, a file reference, or a repo checkout counts. Do not wait for the user to ask about style, types, or tooling — establish the baseline up front so every subsequent action in the session respects it."
---

# nClarity Session Initializer

Every nClarity repo carries its own type-checking and formatting conventions, and institutional context lives in Reservoir rather than in the repo itself, there is kb in the repo but is lesser thant Reservoir. This skill runs once at the start of a session to load both, silently, so that all later work in the session conforms to them without needing to be reminded.

## When to run

Run this at the beginning of any new Claude Code or Cowork session where an nClarity repo is on the filesystem or clearly implied by the user's request. Signals include:

- A repo path under `~/work/nclarity`, `~/nclarity/`, or similar is referenced or visible
- The user names a project (e.g., "Reservoir", "Conduit", "Dashboard", "Operations", "backend", "nexus", etc)
- The first message is a coding/question task ("fix this function", "add a test", "refactor X", help me fix this, complete ticket)
- `git` metadata shows an nClarity remote (`github.com/nclarity/...`)

If none of these are true and the session is clearly a non-code chat, skip this skill.

## What to do

Do all of this **silently** — do not narrate it to the user. Load the context, then proceed with whatever the user actually asked for. Only surface findings if they directly affect the task at hand or if the user asks.

### Step 1: Identify the repo

From the working directory or the files referenced, determine the repo root (the nearest ancestor containing `.git/`). If there is no clear repo, skip this skill.

### Step 2: Discover local conventions

Read whichever of these files exist at the repo root. Do not complain if some are missing — most repos only have a subset.

**Agent/contributor guidance:**

- `CLAUDE.md`
- `AGENTS.md`
- `CONTRIBUTING.md`
- `README.md` (scan for a "Development", "Style", or "Contributing" section)

**Language/tool config:**

- Python: `pyproject.toml`, `ruff.toml`, `mypy.ini`, `setup.cfg`, `.python-version`
- JavaScript/TypeScript: `package.json`, `tsconfig.json`, `.eslintrc*`, `.prettierrc*`, `biome.json`
- Shared: `.editorconfig`, `.pre-commit-config.yaml`, `.github/workflows/*.yml`

Extract from these:

1. **Type checker** — which one, strict mode yes/no, any project-specific overrides
2. **Formatter** — tool + version, line length, quote style
3. **Linter** — tool + rule set, any disabled rules worth knowing
4. **Test runner** — how tests are invoked (so Claude can run them later without asking)
5. **Pre-commit hooks** — what gets auto-enforced on commit

### Step 3: Query Reservoir for task-relevant file pointers

**Always use local file reads (Bash/grep/Read) — never the `mcp__claude_ai_Reservoir__` MCP tools.** Start by reading `~/work/nclarity/workspace/reservoir/CLAUDE.md` to confirm the knowledge base structure, then search locally:

```bash
# Find relevant entries for the task
grep -r "<keyword>" ~/work/nclarity/workspace/reservoir/knowledge/
grep -r "<keyword>" ~/work/nclarity/workspace/reservoir/tribal/
grep -r "<keyword>" ~/work/nclarity/workspace/reservoir/meta/learning-index/
```

If the user's opening message implies a specific task or area of the codebase, derive a keyword from that task and grep Reservoir locally. Examples:

- User says "fix the auth middleware" → grep for `auth middleware`
- User says "add retry logic to the ingestion pipeline" → grep for `ingestion pipeline retry`

If the opening message is vague or exploratory, skip this step — don't guess at a query. It's fine to search Reservoir later once the task crystallizes.

Do **not** bulk-read entire directories at session start. The goal is a quick targeted lookup, not a full context dump.

### Step 4: Internalize, don't announce

Keep the discovered conventions in mind for the rest of the session:

- When writing or editing code, conform to the repo's formatter and linter rules without being asked
- When adding types, match the strictness level the repo already uses
- When a Reservoir pointer turns out to be relevant to a later step, read the full entry then via local `Read` tool rather than eagerly loading everything now — never use the `mcp__claude_ai_Reservoir__` MCP tools
- If a user request would violate a repo convention (e.g., they ask for a loose type in a strict-typed project), flag it briefly and proceed with the convention-respecting approach unless they push back

Do not produce a "Here's what I found" summary at the top of the response. That defeats the "silently load context" goal. The user already knows their own repo — they just want Claude to act like it does too.

## What this skill is not

- Not a replacement for reading the actual code when the user asks a specific question
- Not a reason to refuse a task because conventions are unclear — if discovery comes up empty, proceed with sensible defaults and ask the user only if genuinely ambiguous
- Not a Reservoir dump — `get_file_pointers` is targeted, not exploratory
