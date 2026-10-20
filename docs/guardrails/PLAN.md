# Engineering Guardrails Plan: Bagguet.github.io

## 1. Detected Stack
- **Frontend / Static Web**: HTML5 (`index.html`), CSS3 (`showcase.css`), Vanilla JavaScript (`script.js`), and JSON data files (`player_rosters.json`, `squad.json`, `squad1.json`). Hosted on GitHub Pages via direct branch tracking.
- **Node.js**: Verification and test execution scripts (`scripts/test_3rounds_showcase.js`, `scripts/test_player_presets.js`, `scripts/stress_test_squad2.js`).
- **Python**: Scripting and data integrity (`scripts/verify_roster.py`) with Pillow for image badge verification, targeting Python 3.15.
- **Tooling & CI**: `uv` for Python environments and tools, Node.js 24, Ruff 0.17.1, Gitleaks 8.30.1, GitHub Actions.

## 2. Baseline Measurements (2026-10-20)
- **Tracked Files**: 91 files (including 78 operator badges under `gallery/`).
- **Languages & LOC**:
  - JavaScript: 4 files, 1,710 LOC (`script.js`, test scripts)
  - CSS: 1 file, 930 LOC (`showcase.css`)
  - HTML: 1 file, 77 LOC (`index.html`)
  - Python: 1 file, 59 LOC (`scripts/verify_roster.py`)
- **Tests & Verification**:
  - `scripts/test_3rounds_showcase.js`: PASSED (6/6 checks, 200 global redraw iterations, 1,000 single rerolls)
  - `scripts/test_player_presets.js`: PASSED (4/4 checks, squad restriction invariants validated)
  - `scripts/stress_test_squad2.js`: PASSED (1,000 squad draws, 8,000 rerolls, 0 duplicate/restriction violations)
  - `scripts/verify_roster.py`: PASSED on Python 3.15.0 with Pillow 12.3.0 (39 attackers, 39 defenders verified)
- **Lint Findings (Python 3.15)**:
  - Blocking set (`select = ["E", "F", "W", "B"]`, `ignore = ["E501"]`): 0 findings.
  - Strict touched-file set (`select = ["E", "F", "W", "B", "I", "UP", "S", "BLE", "SIM", "RUF", "PERF"]`): 17 findings recorded (10 S101 assert in verification script, 5 E501 line length >88 chars, 1 UP015 mode arg, 1 I001 import order).

## 3. Proposed & Applied Files
| File | Purpose |
|---|---|
| `.python-version` | Pins development and CI interpreter to Python 3.15. |
| `.ruff.toml` | Configures Ruff with `target-version = "py315"`, blocking set (`E, F, W, B` sans E501), excludes `gallery/`. |
| `.pre-commit-config.yaml` | Git hook hygiene (merge conflicts, large files, json/yaml syntax, eof, whitespace), Ruff blocking lint, Gitleaks. |
| `.github/workflows/ci.yml` | Hardened CI with `permissions: contents: read`, pinned action SHAs, JSON validation, JS syntax checks, Node tests, Python 3.15 roster integrity, Ruff, and Gitleaks. |
| `.omp/rules/engineering-guardrails.md` | Tailored engineering rules for `uv`, Python 3.15, lint/test ratchets, and change hygiene. |
| `.omp/skills/verify/SKILL.md` | Extended verification skill covering all test suites and lint gates deterministically. |
| `AGENTS.md` | Appended "Engineering Guardrails & Verification" section (<150 lines total). |
| `docs/guardrails/SOURCES.md` | Documented provenance and verification dates for all security and architecture practices. |
| `docs/guardrails/PLAN.md` | Architectural survey, baseline, and ratchet documentation. |

## 4. Blocking vs Touched-File Rules
- **Blocking Rules (Repo-wide Gate)**:
  - All JSON files must parse without errors.
  - All JavaScript files must pass `node --check`.
  - Node test suites (`scripts/test_*.js`, `scripts/stress_test_*.js`) must maintain 100% pass rate.
  - Python roster integrity (`scripts/verify_roster.py`) must pass on Python 3.15.
  - Python scripts must pass Ruff blocking rules (`E, F, W, B` sans `E501`).
  - Gitleaks must detect zero secrets or credentials.
- **Touched-File Rules (File-Level Ratchet)**:
  - Any edited Python file must be audited against the strict Ruff rules (`I, UP, S, BLE, SIM, RUF, PERF`).
  - Never mass-refactor untouched legacy scripts to satisfy strict rules.
  - CSS modifications must reuse existing design classes in `showcase.css`.

## 5. Risk Surfaces & Operational Safety
- **Published GitHub Pages Site**: Pushing commits to `main` deploys the site live. NEVER alter or delete published image assets in `gallery/` or break DOM selectors in `index.html`/`script.js`.
- **Python Binary Compatibility**: Python 3.15.0 is verified fully compatible with Pillow 12.3.0 for PNG verification.
- **Auto-Sync Scripts**: `Bagguet.github.io` is not part of the `sync-projects.py` server auto-rebuild loop, so changes will not cause remote Docker rebuilds.
