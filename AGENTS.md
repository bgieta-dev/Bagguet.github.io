# Bagguet.github.io

Rainbow Six Siege Squad Showcase & Randomizer on GitHub Pages (`https://bagguet.github.io`).

## Deployment & Workflows
- **Hosting**: GitHub Pages via root static branch (`main`).
- **CI Gate**: `.github/workflows/ci.yml` validates JSON datasets, JavaScript syntax, Node tests, Python 3.15 roster integrity, Ruff lints, and secrets. CI does not deploy.

## Critical Invariants
- **Asset Preservation**: NEVER alter published assets in `gallery/` or delete operator image files.
- **Roster Parity**: Maintain 39/39 attacker/defender disk-to-script parity (`verify_roster.py`). Squad draws must remain collision-free.
- **Python Tooling**: Target Python 3.15 (`.python-version`). Manage exclusively via `uv`. Bare `pip` and modifying system Python are forbidden.
- **Verification Gate**: Node test suites, JS syntax checks, and roster verification must pass 100% before completion.

## Scoped Rules & Agents
Domain-specific rules reside in `.omp/rules/`:
- `engineering-guardrails.md`: uv, Python 3.15, Node test suites, Ruff ratchet, change hygiene.
- `frontend-reuse-clean-code.md`: CSS/JS reuse and single source of truth.
- `ui-design-accessibility.md`: Apple design principles, WCAG AA touch targets, layout.

Local specialists in `.omp/agents/`:
- `r6s-operator-researcher`: Operator data and metadata research.
- `r6s-asset-curator`: Icon download, optimization, and gallery integrity.
