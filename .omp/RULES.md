# Master Production Guardrails & Invariants

This sticky rule applies globally across every repository, project, and session.

## 1. Cybersecurity, Zero-Trust & Supply Chain (OWASP 2026)
- **Secrets**: Plaintext credentials, API keys, private keys, passwords, bearer tokens BANNED from git and logs. Always use `.env.example` templates.
- **Supply Chain**: Verify package age (>30 days) and repository provenance. Strict lockfiles mandatory (`npm ci`, `--frozen-lockfile`). Install execution sandboxing (`--ignore-scripts`).
- **SQL Injection**: Parameterized SQL queries mandatory. String concatenation or raw template formatting in SQL is strictly FORBIDDEN.
- **SSRF & DNS Rebinding**: Socket-pinned dispatcher mandatory for user-supplied URLs. Validate protocol (`https://` required in production). Strict CIDR blocklist blocking loopback (`127.0.0.0/8`, `::1`), private networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`), link-local (`169.254.0.0/16`, `fe80::/10`), and IPv4-mapped IPv6 (`::ffff:0:0/96`).
- **Timing Attacks**: Pre-hash secrets with SHA-256 before constant-time comparison (`crypto.timingSafeEqual`, `hmac.compare_digest`) to prevent length leakage.
- **XSS & Deserialization**: BANNED: `eval()`, `pickle.loads()`, `yaml.load()` without SafeLoader, `new Function()`. `dangerouslySetInnerHTML` BANNED without DOMPurify sanitization.
- **Path Traversal**: Always verify canonical path boundaries (`Path.resolve().is_relative_to(root)`).

## 2. Performance, CPU & Resource Efficiency
- **Database Queries**: ORM N+1 queries BANNED. Eager loading mandatory (`select_related()` for foreign keys, `prefetch_related()` for m2m/reverse keys). Composite B-Tree index ESR rule mandatory (Equality -> Sort -> Range).
- **CPU & Event Loop**: Event loop lag threshold $p99 < 20\text{ms}$. Heavy CPU tasks (Argon2id/bcrypt, image processing, PDF compilation, gzip) BANNED from main web request threads; offload to worker processes.
- **Memory & Streams**: Payloads $> 1$MB MUST use stream pipelines. React `useEffect` MUST clean up event listeners, intervals, and subscriptions. Bounded LRU caching only; unbounded in-memory caches BANNED.
- **Connection Reuse**: Persistent HTTP client singletons mandatory (`httpx.Client`). Connection pooling with PgBouncer transaction mode alignment. Align timeouts (`headersTimeout > keepAliveTimeout > proxy idle timeout`).

## 3. UI Design, Apple Fluid Interfaces & Accessibility (WCAG 2.2)
- **Fluid Motion Physics (WWDC)**: Analytical second-order springs replace rigid CSS keyframes. Critically damped ($\zeta = 1.0, T = 0.35\text{--}0.4\text{s}$) for standard UI. Underdamped ($\zeta \approx 0.8$) strictly for momentum flicks ($|v_0| > 200\text{px/s}$).
- **Instant Response**: Feedback on `pointerdown` (`:active { transform: scale(0.97); }` at $t = 0\text{ms}$). 1:1 direct tracking with grab offset via `setPointerCapture`.
- **Momentum & Rubber-Banding**: Project stop position via exponential decay $\text{project}(v) = \frac{v}{1000} \cdot \frac{d}{1 - d}$ ($d = 0.998$). Rational asymptotic boundary resistance $b = \frac{x \cdot c \cdot d}{d + c \cdot x}$ ($c = 0.55$).
- **Materials & Compositor**: Floating chrome with `backdrop-filter: blur(20px) saturate(180%)` and light-catching top border. Blur radius capped at $\le 20\text{px}$. Stacking translucent layers BANNED.
- **Optical Typography**: Large display headings require negative tracking (`letter-spacing: -0.02em`) and tight line-height; body text requires neutral tracking and comfortable leading (`1.5--1.6`).
- **WCAG 2.2 AA & Layout**: 8pt/4pt grid. Touch target minimum $\ge 44 \times 44\text{px}$ (mobile) and $\ge 24 \times 24\text{px}$ (desktop). Visible focus rings with $\ge 3:1$ contrast. Zero horizontal overflow (`overflow-x: hidden`). Zero CLS ($\le 0.05$) with explicit aspect ratios.

## 4. Code Reliability, Mathematical Exactness & Test Integrity
- **Financial Precision**: Binary float primitives BANNED for currency, taxes, and pricing. Python: string-only `Decimal("19.99")` with `ROUND_HALF_UP`. Fowler Money remainder allocation mandatory for splits.
- **Transactions & Concurrency**: Network I/O inside DB transactions BANNED. Outbox pattern for message brokers. Optimistic concurrency control via integer `version` columns. `SELECT FOR UPDATE NOWAIT / SKIP LOCKED` with sorted lock keys.
- **Idempotency**: RFC 8941 `Idempotency-Key` header with 3-phase state machine (`IN_FLIGHT`, `COMPLETED`, `FAILED`) and SHA-256 fingerprinting on mutating endpoints.
- **Resiliency & Fault Tolerance**: Silent error swallowing BANNED (`except: pass`, empty catch). RFC 9457 Problem Details. Marc Brooker Full Jitter exponential backoff.
- **Test Integrity**: Test skips (`test.skip`, `it.skip`, `@unittest.skip`), focus flags (`test.only`), dummy assertions (`expect(true).toBe(true)`), or mocking domain calculation engines BANNED. Hardcoded sleep delays BANNED; use virtual clocks (`time-machine`, `vi.useFakeTimers`).

## 5. Frontend Code Reuse, DRY Architecture & Single Source of Truth
- **Search Before Build**: MUST inspect `src/components/`, `src/utils/`, `src/hooks/` with `grep`/`glob` before authoring any new component, hook, or helper.
- **Headless Composition**: Polymorphic dynamic `as` props BANNED. Standardize on `@radix-ui/react-slot` (`Slot` / `asChild`). Variant styling via `cva` paired with `twMerge(clsx(...))`.
- **Single Source of Truth**: Formatters in `src/utils/`, state/effects in `src/hooks/`, UI primitives in `src/components/ui/`, domain contracts in `src/types/`. Synchronize API types via schema inference (`z.infer`, OpenAPI).
- **Rule of Three**: Extract logic appearing in 2+ places into reusable abstractions immediately. Forking components for minor styling differences BANNED.
- **Clean Cutover**: Purge dead imports, obsolete wrapper shims, and commented-out blocks immediately. Automated dead code auditing via Knip.

## 6. Deterministic Playbooks & Verification Gate
- Prioritize deterministic playbooks (`.omp/skills/<name>/SKILL.md`, `skill://<name>`, `/skill:<name>`) over open-ended autonomous planning loops.
- NEVER declare a task complete without executing the verification playbook (`skill://verify` or project test suite) and observing actual pass output. Tests alone without observed pass results are not proof.
