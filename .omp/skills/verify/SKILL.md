---
name: verify
description: Verification playbook for Bagguet.github.io static web assets, JSON rosters, and JavaScript syntax.
alwaysApply: false
---
# Skill: verify

## Objective
Validate all frontend assets, JavaScript scripts, and JSON data structures before deployment to GitHub Pages.

## Step-by-Step Procedure
1. Validate JSON data files:
   ```bash
   node -e 'JSON.parse(require("fs").readFileSync("player_rosters.json"))'
   node -e 'JSON.parse(require("fs").readFileSync("squad.json"))'
   node -e 'JSON.parse(require("fs").readFileSync("squad1.json"))'
   ```
2. Verify JavaScript syntax across all scripts:
   ```bash
   node --check script.js
   for f in scripts/*.js; do node --check "$f"; done
   ```
3. Run Node test suite:
   ```bash
   node scripts/test_3rounds_showcase.js
   node scripts/test_player_presets.js
   node scripts/stress_test_squad2.js
   ```
4. Check Python operator roster integrity (Python 3.15):
   ```bash
   uv run --python 3.15 --no-project --with pillow python scripts/verify_roster.py
   ```
5. Lint Python scripts with Ruff blocking set:
   ```bash
   uv tool run --from ruff@0.17.1 ruff check --target-version py315 scripts/
   ```
6. Run pre-commit hygiene and secret scan on touched files:
   ```bash
   uv tool run pre-commit run --files <changed-files>
   ```
7. Check gallery image references:
   Verify all 78 images (39 attackers, 39 defenders) referenced in `player_rosters.json` exist under `gallery/`.

## Validation Gate
- Zero syntax errors in `script.js` and `scripts/*.js`.
- All JSON files parse cleanly.
- Node test suite passes with 100% compliance across all 3 suites.
- Roster integrity passes on Python 3.15 with 39/39 attackers/defenders parity.
- Zero Ruff blocking errors on scripts.
- Zero secrets detected.
