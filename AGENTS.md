# Project Agent Instructions: Bagguet.github.io

## 1. Operating Rules
- Harness & Tooling: We use `omp`. Never update `CLAUDE.md`. Always update `AGENTS.md`.
- Knowledge Fallback: Check Obsidian vault (`/home/bgieta/Coding/agent-kb/vault/`) or internet search before guessing.

## 2. Production Guardrails & Playbooks
- Obey master rules in `.omp/RULES.md` and `.omp/rules/*.md`.
- Follow Apple Design standards (`skill://apple-design`) for all frontend UI elements, micro-interactions, and typography.
- Code reuse & DRY: Reuse existing CSS classes (`showcase.css`) and script functions (`script.js`).
- Always execute verification playbook (`skill://verify` or `/skill:verify`) before declaring work complete.
