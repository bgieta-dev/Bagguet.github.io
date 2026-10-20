# Project Agent Instructions: Bagguet.github.io

## 1. Operating Rules
- Harness & Tooling: We use `omp`. Never update `CLAUDE.md`. Always update `AGENTS.md`.
- Knowledge Fallback: Check Obsidian vault (`/home/bgieta/Coding/agent-kb/vault/`) or internet search before guessing.

## 2. Production Guardrails & Playbooks
- Obey master rules in `.omp/RULES.md` and `.omp/rules/*.md`.
- Follow Apple Design standards (`skill://apple-design`) for all frontend UI elements, micro-interactions, and typography.
- Code reuse & DRY: Reuse existing CSS classes (`showcase.css`) and script functions (`script.js`).
- Always execute verification playbook (`skill://verify` or `/skill:verify`) before declaring work complete.

## 3. Engineering Guardrails & Verification
- Project Rules: `.omp/rules/engineering-guardrails.md`.
- Python Version: Target Python 3.15 (`.python-version`), interpreter managed via `uv`.
- Verification Playbook: Run `skill://verify` before declaring completion.
- Exact Verification Commands:
  - JSON parse: `node -e 'for (const f of ["player_rosters.json","squad.json","squad1.json"]) JSON.parse(require("fs").readFileSync(f))'`
  - JS syntax: `node --check script.js && for f in scripts/*.js; do node --check "$f"; done`
  - Node tests: `node scripts/test_3rounds_showcase.js && node scripts/test_player_presets.js && node scripts/stress_test_squad2.js`
  - Python roster integrity: `uv run --python 3.15 --no-project --with pillow python scripts/verify_roster.py`
  - Ruff blocking lint: `uv tool run --from ruff@0.17.1 ruff check --target-version py315 scripts/`
  - Pre-commit local gate: `uv tool run pre-commit run --files <changed-files>`
- Forbidden Actions:
  - NEVER alter published web assets in `gallery/` or delete operator image files.
  - NEVER commit with failing Node test suites or broken roster parity (39/39).
  - NEVER use bare `pip` or modify global system Python.
  - NEVER create or update `CLAUDE.md`.
