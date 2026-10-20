# Engineering Guardrails Sources & Provenance

| Practice | Source URL | Checked Date | Where Applied |
|---|---|---|---|
| Python 3.15 target in Ruff | https://docs.astral.sh/ruff/settings/ | 2026-10-20 | `.ruff.toml`, `.omp/rules/engineering-guardrails.md` |
| Python 3.15 language features in Astral tools | https://astral.sh/blog/python-3.15 | 2026-10-20 | `.python-version`, `.github/workflows/ci.yml` |
| GitHub Actions token least privilege (`permissions: contents: read`) | https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/GitHub_Actions_Security_Cheat_Sheet.md | 2026-10-20 | `.github/workflows/ci.yml` |
| GitHub Actions commit SHA pinning & supply chain security | https://blog.stephane-robert.info/en/post/github-actions-2026-security-roadmap/ | 2026-10-20 | `.github/workflows/ci.yml` |
| CI runner git credential isolation (`persist-credentials: false`) | https://safeguard.sh/resources/blog/github-actions-security-best-practices-2022 | 2026-10-20 | `.github/workflows/ci.yml` |
| AGENTS.md specification & context discipline | https://agents.md/ | 2026-10-20 | `AGENTS.md` |
| Machine context constraints & actionable self-verification loops | https://aaif.io/blog/writing-an-effective-agents-md | 2026-10-20 | `AGENTS.md`, `.omp/skills/verify/SKILL.md` |
| setup-uv Python version management in GitHub Actions | https://github.com/astral-sh/setup-uv | 2026-10-20 | `.github/workflows/ci.yml` |
