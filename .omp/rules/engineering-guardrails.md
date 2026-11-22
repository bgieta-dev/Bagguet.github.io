---
name: engineering-guardrails
description: Engineering guardrails for Bagguet.github.io including uv, Python 3.15, Node test suites, lint ratchet, and change hygiene.
globs: ["**/*.js", "**/*.json", "**/*.py", ".github/**"]
alwaysApply: true
---
# Rule: Engineering Guardrails (uv, Python 3.15, Node test suites, lint ratchet, change hygiene)

Owner: `engineering-guardian` / `guardrail-architect`. Playbook: `skill://verify`.

## 1. Tooling: uv & Node
- uv is the ONLY Python tool/venv manager: `uv run`, `uv tool run`, `uv python install`.
- BANNED: bare `pip install`, `python -m pip`, `python -m venv`, `--break-system-packages`. System Python is PEP 668 protected.
- Node.js is used for running JavaScript syntax checks (`node --check`) and executing unit/stress test suites.
- Published web assets in `gallery/` are excluded from linter sweeps and automated reformatting.

## 2. Python Version Policy
- Target interpreter: **Python 3.15** (`.python-version`).
- Ruff linting and formatting targets: `target-version = "py315"`.
- If a binary dependency lacks 3.15 wheel support, fall back to newest available Python (3.14, 3.13). Today, Pillow 12.3.0 is verified working on Python 3.15.0.
- All file reads in Python must explicitly specify `encoding="utf-8"`.

## 3. Lint Ratchet (Ruff pinned `0.17.1`)
- **Blocking set** in `.ruff.toml`: `select = ["E", "F", "W", "B"]`, `ignore = ["E501"]`, `extend-exclude = ["gallery"]`. Must stay 100% clean repo-wide (currently 0 errors).
- **Touched-file rule**: Any edited Python file must be audited against the strict set: `uv tool run --from ruff@0.17.1 ruff check --target-version py315 --select E,F,W,B,I,UP,S,BLE,SIM,RUF,PERF <file>`. Baseline recorded on 2026-10-20 for `scripts/verify_roster.py`: 17 findings (10 S101 assert in script, 5 E501 line length, 1 UP015 mode arg, 1 I001 import sort). Never mass-rewrite legacy files without explicit instruction.
- Never add `# noqa` or ignore flags to suppress findings without written reason.

## 4. Test & Verification Ratchet
- Node test suites:
  - `scripts/test_3rounds_showcase.js`: 6/6 test stages passed, global uniqueness verified across 200 iterations and 1000 single-round rerolls.
  - `scripts/test_player_presets.js`: 4/4 verification stages passed, player preset restrictions verified.
  - `scripts/stress_test_squad2.js`: 1000 squad draws, 8000 rerolls, 0 duplicate or restriction violations.
- Python roster integrity:
  - `scripts/verify_roster.py`: 39/39 attackers and defenders parsed from `script.js`, 78/78 PNG files validated on disk, name extraction verified.
- Test counts must never decrease, and 100% pass rate is mandatory before completing any change.

## 5. Change Hygiene Checklist
1. Never edit published image assets under `gallery/`.
2. Ensure JSON datasets (`player_rosters.json`, `squad.json`, `squad1.json`) remain strictly valid JSON.
3. Validate JavaScript syntax with `node --check` across `script.js` and `scripts/*.js`.
4. Execute `skill://verify` before declaring completion.
5. No hardcoded credentials, API keys, or private keys.

## 6. Enforcement Layers
| Layer | Artifact |
|---|---|
| Steering | `AGENTS.md`, `.omp/RULES.md`, this file |
| Local gate | `.pre-commit-config.yaml` (hygiene, ruff blocking set, gitleaks); `uv tool run pre-commit run --files <files>` |
| CI gate | `.github/workflows/ci.yml` (JSON validation, JS syntax, Node tests, Python 3.15 roster integrity, ruff, gitleaks) |
| Ratchets | Zero blocking lint findings, 100% test pass floor, touched-file rule |

Sources and verification dates: `docs/guardrails/SOURCES.md`.
