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
2. Verify JavaScript syntax:
   ```bash
   node -c script.js
   ```
3. Check gallery image references:
   Verify all images referenced in `player_rosters.json` exist under `gallery/`.

## Validation Gate
- Zero syntax errors in `script.js`.
- All JSON files parse cleanly.
- No broken image links in `gallery/`.
