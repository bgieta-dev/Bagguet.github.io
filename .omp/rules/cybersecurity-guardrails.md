---
name: cybersecurity-guardrails
description: Non-negotiable enterprise cybersecurity rules preventing OWASP Top 10 vulnerabilities, supply-chain slopsquatting, SSRF/DNS-rebinding TOCTOU, timing attacks, and secret leakage.
alwaysApply: true
---
# Enterprise Cybersecurity & Defense-in-Depth Guardrails

## 1. Supply Chain Integrity & AI Package Hallucination Defense (Slopsquatting)
- **Slopsquatting & Phantom Dependency Invariant**:
  - LLMs hallucinate dependencies in ~20% of code generation loops; attackers preemptively register these names with embedded backdoors.
  - NEVER install, import, or introduce third-party dependencies recommended by AI prompts or coding assistants without verifying their package index existence, publication date, download history, and repository provenance.
  - Dependencies registered within the last 30 days, possessing single-digit weekly downloads, or lacking a verified source repository MUST NOT be added to any project manifest.
- **Deterministic Lockfile Pinning**:
  - All package managers MUST use strict, deterministic lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `poetry.lock`, `Cargo.lock`, `go.sum`).
  - Lockfiles MUST be committed to version control. Wildcard or unpinned floating dependencies (`*`, `latest`, `^` without a lockfile) in production builds are strictly FORBIDDEN.
  - CI/CD pipelines MUST execute immutable installation modes: `npm ci`, `pnpm install --frozen-lockfile`, `poetry install --no-root --sync`, or `cargo build --locked`.
- **Lifecycle Script Execution Sandbox**:
  - Package installation during automated coding sessions or unvetted CI runners MUST disable arbitrary lifecycle scripts:
    ```bash
    npm install --ignore-scripts
    pnpm install --ignore-scripts
    ```
  - Third-party packages requiring native post-install compilation (`node-gyp`, CMake) must be audited and explicitly allowlisted in configuration.

## 2. Server-Side Request Forgery (SSRF) & DNS Rebinding Elimination
- **DNS Rebinding TOCTOU Invariant (Time-of-Check to Time-of-Use)**:
  - Resolving a hostname once with `dns.resolve()` or `socket.gethostbyname()` and subsequently fetching the original URL via `fetch(url)` or `requests.get(url)` is strictly FORBIDDEN.
  - Rationale: Attackers use DNS records with a 0-second TTL that resolve to a public IP on check and rebind to `127.0.0.1` or `169.254.169.254` on connect.
  - Defeating TOCTOU: Outbound HTTP clients MUST pin the connection socket directly to the validated IP address while preserving the original `Host` header and TLS Server Name Indication (SNI).
- **Prohibited Outbound Protocol Schemes**:
  - Outbound requests fetching user-supplied URLs MUST strictly whitelist `https://` (or `http://` only if explicitly required and isolated).
  - FORBIDDEN: `file://`, `gopher://`, `dict://`, `ftp://`, `ldap://`, `jar://`, `data:`, `blob:`, `expect://`.
- **Redirect Chain Validation**:
  - Automatic redirect following (`maxRedirects > 0`, `follow_redirects=True`) is FORBIDDEN on untrusted URLs unless every redirect target IP is validated through the SSRF guard before the subsequent request is dispatched.
- **Comprehensive CIDR IP Blocklist**:
  - An outbound connection target IP MUST NOT intersect with any of the following reserved, private, loopback, or cloud-metadata ranges:
    - **IPv4 Disallowed CIDRs**:
      - `0.0.0.0/8` (Current network)
      - `10.0.0.0/8` (RFC 1918 Private)
      - `100.64.0.0/10` (RFC 6598 Carrier-Grade NAT)
      - `127.0.0.0/8` (RFC 1122 Loopback)
      - `169.254.0.0/16` (RFC 3927 Link-Local / Cloud Metadata: AWS IMDS, GCP, Azure)
      - `172.16.0.0/12` (RFC 1918 Private)
      - `192.0.0.0/24` (RFC 6890 IETF Protocol Assignments)
      - `192.0.2.0/24` (RFC 5737 TEST-NET-1)
      - `192.168.0.0/16` (RFC 1918 Private)
      - `198.18.0.0/15` (RFC 2544 Network Interconnect Benchmark)
      - `198.51.100.0/24` (RFC 5737 TEST-NET-2)
      - `203.0.113.0/24` (RFC 5737 TEST-NET-3)
      - `224.0.0.0/4` (RFC 5771 Multicast)
      - `240.0.0.0/4` (RFC 1112 Reserved / Future use)
      - `255.255.255.255/32` (Limited Broadcast)
    - **IPv6 Disallowed CIDRs**:
      - `::/128` (Unspecified)
      - `::1/128` (Loopback)
      - `::ffff:0:0/96` (IPv4-mapped IPv6 — critical bypass vector, e.g. `::ffff:127.0.0.1`)
      - `::ffff:0:0:0/96` (IPv4-translated)
      - `64:ff9b::/96` (IPv4/IPv6 translation RFC 6052)
      - `100::/64` (Discard prefix RFC 6666)
      - `2001:db8::/32` (Documentation)
      - `2002::/16` (6to4 transition)
      - `fc00::/7` (Unique Local Addresses - ULA RFC 4193)
      - `fe80::/10` (Link-Local unicast RFC 4291)
      - `ff00::/8` (Multicast)
- **Node.js Production Pinned-Socket SSRF Guard Implementation**:
  ```typescript
  import dns from 'node:dns/promises';
  import http from 'node:http';
  import https from 'node:https';
  import ipaddr from 'ipaddr.js';

  function isBlockedIP(ipString: string): boolean {
    const addr = ipaddr.parse(ipString);
    const range = addr.range();
    const disallowedRanges = [
      'unspecified', 'loopback', 'private', 'linkLocal',
      'carrierGradeNat', 'broadcast', 'reserved', 'rfc6598'
    ];
    if (disallowedRanges.includes(range)) return true;
    if (addr.kind() === 'ipv6' && (addr as ipaddr.IPv6).isIPv4MappedAddress()) {
      return isBlockedIP((addr as ipaddr.IPv6).toIPv4Address().toString());
    }
    return false;
  }

  export async function safeFetch(targetUrl: string, init?: RequestInit): Promise<Response> {
    const parsed = new URL(targetUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error(`Forbidden protocol: ${parsed.protocol}`);
    }

    // Resolve DNS records
    const lookup = await dns.lookup(parsed.hostname, { all: true });
    if (!lookup.length) throw new Error('Host resolution failed');

    for (const entry of lookup) {
      if (isBlockedIP(entry.address)) {
        throw new Error(`SSRF Blocked: ${parsed.hostname} resolved to ${entry.address}`);
      }
    }

    // Pin connection to first validated IP
    const validatedIp = lookup[0].address;
    const isHttps = parsed.protocol === 'https:';
    const agent = isHttps
      ? new https.Agent({ lookup: (_host, _options, cb) => cb(null, validatedIp, lookup[0].family) })
      : new http.Agent({ lookup: (_host, _options, cb) => cb(null, validatedIp, lookup[0].family) });

    return fetch(targetUrl, {
      ...init,
      // @ts-ignore Node undici / agent dispatcher binding
      dispatcher: agent,
      redirect: 'manual' // Prevent uninspected redirect hops
    });
  }
  ```

## 3. Cryptographic Invariants & Timing Attack Mitigation
- **Constant-Time Comparison Invariant**:
  - Standard equality operators (`===`, `==`, `strcmp`, `memcmp`) short-circuit on the first differing byte, leaking secret byte values through statistical latency measurement.
  - Constant-time primitives (`crypto.timingSafeEqual` in Node.js, `hmac.compare_digest` in Python) MUST be used for comparing:
    - Session tokens, API keys, webhook HMAC signatures, CSRF tokens, and password reset tokens.
- **The Length-Leak Pitfall & Pre-Hashing Defense**:
  - `crypto.timingSafeEqual` throws a `TypeError: Input buffers must have the same length` when byte lengths differ.
  - Adding `if (bufA.length !== bufB.length) return false;` introduces an immediate early-exit timing oracle leaking the secret's exact byte count.
  - Python's `hmac.compare_digest` also evaluates length upfront and returns early.
  - **Zero-Leak Invariant**: Both user input and the target secret MUST be hashed with SHA-256 before constant-time comparison, transforming both inputs into guaranteed 32-byte digests.
- **Node.js / TypeScript Constant-Time Verification**:
  ```typescript
  import crypto from 'node:crypto';

  export function timingSafeCompare(userProvided: string, actualSecret: string): boolean {
    const hashA = crypto.createHash('sha256').update(String(userProvided)).digest();
    const hashB = crypto.createHash('sha256').update(String(actualSecret)).digest();
    return crypto.timingSafeEqual(hashA, hashB);
  }
  ```
- **Python Constant-Time Verification**:
  ```python
  import hashlib
  import hmac

  def timing_safe_compare(user_provided: str, actual_secret: str) -> bool:
      hash_a = hashlib.sha256(user_provided.encode("utf-8")).digest()
      hash_b = hashlib.sha256(actual_secret.encode("utf-8")).digest()
      return hmac.compare_digest(hash_a, hash_b)
  ```
- **Password Hashing Algorithms**:
  - Passwords MUST be hashed using memory-hard, salt-generating key derivation functions:
    - **Argon2id** (Preferred): $m=65536\text{ KiB}$ (64 MiB), $t=3$ iterations, $p=4$ parallel lanes.
    - **bcrypt**: Cost factor $\ge 12$.
    - **scrypt**: $N=32768, r=8, p=1$.
  - FORBIDDEN: MD5, SHA-1, SHA-256, SHA-512, or plain HMAC for password storage.
- **Cryptographic Randomness (CSPRNG)**:
  - Cryptographic tokens, nonces, salt values, and session IDs MUST be generated using cryptographically secure pseudorandom number generators:
    - Node.js: `crypto.randomBytes(32)`
    - Python: `secrets.token_bytes(32)` or `secrets.token_urlsafe(32)`
    - Web Crypto API: `crypto.getRandomValues(new Uint8Array(32))`
  - FORBIDDEN: `Math.random()`, `random.random()`, `rand.Int()`.
- **Symmetric Encryption Standards**:
  - MUST use Authenticated Encryption with Associated Data (AEAD): **AES-256-GCM** or **ChaCha20-Poly1305**.
  - Nonces/IVs MUST be cryptographically unique per operation (96-bit / 12-byte for GCM). Nonce reuse with the same key is a critical fatal failure.
  - FORBIDDEN: AES in ECB mode (`AES/ECB`) or unauthenticated CBC mode (`AES/CBC` without HMAC-SHA256).

## 4. HTTP Security Headers & Transport Hardening (OWASP OSHP)
All production web servers, API gateways, and reverse proxies MUST emit the full OWASP Secure Headers baseline on all responses:

```http
# 1. Transport Security (HSTS) - Enforce HTTPS for 2 years across all subdomains
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload

# 2. Content Execution & XSS Mitigation (CSP)
Content-Security-Policy: default-src 'self'; form-action 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; upgrade-insecure-requests

# 3. Hardware & Browser Capability Restrictions (Permissions-Policy)
Permissions-Policy: accelerometer=(), autoplay=(), camera=(), cross-origin-isolated=(), display-capture=(), encrypted-media=(), fullscreen=(), geolocation=(), gyroscope=(), keyboard-map=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(), screen-wake-lock=(), sync-xhr=(self), usb=(), web-share=(), xr-spatial-tracking=(), clipboard-read=(), clipboard-write=(), gamepad=(), hid=(), idle-detection=(), interest-cohort=(), serial=(), unload=()

# 4. MIME-Type Sniffing Prevention
X-Content-Type-Options: nosniff

# 5. Framing & Clickjacking Defense (Legacy compatibility alongside frame-ancestors)
X-Frame-Options: DENY

# 6. Referrer Leakage Defense
Referrer-Policy: strict-origin-when-cross-origin

# 7. Cross-Origin Process & Embedding Isolation
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
```

- **CSP Directive Non-Inheritance Warnings**:
  - `form-action` and `base-uri` **DO NOT** inherit from `default-src`. If omitted, an attacker injecting an HTML `<form>` or `<base>` tag can hijack form submissions and relative script URLs to external servers. They MUST be explicitly declared as `'self'`.
  - SPAs requiring dynamic scripts MUST use nonce-based CSP (`script-src 'nonce-{RANDOM_BASE64}' 'strict-dynamic'`). Allowlisting broad CDN domains is FORBIDDEN.
- **Cookie Security Invariants**:
  - State-bearing cookies MUST configure all three flags:
    - `Secure`: Transmitted solely over TLS.
    - `HttpOnly`: Inaccessible to client JavaScript (`document.cookie`), mitigating XSS session theft.
    - `SameSite=Lax` (default) or `SameSite=Strict` (for sensitive operations).
  - Session identifiers MUST use cookie prefixes: `__Host-` (requires `Secure`, no domain attribute, path `/`) or `__Secure-`.
- **CORS Configuration Rules**:
  - FORBIDDEN: `Access-Control-Allow-Origin: *` when `Access-Control-Allow-Credentials: true` is enabled.
  - Blind reflection of the incoming `Origin` header into `Access-Control-Allow-Origin` is strictly FORBIDDEN. Origins MUST be matched against an explicit server-side allowlist.
  - `Access-Control-Allow-Methods` MUST specify only verbs actively handled by the endpoint (e.g., `GET, POST, OPTIONS`).

## 5. Injection Prevention (SQLi, Command, Template, XSS)
- **SQL Injection Defense**:
  - All database queries MUST use parameterized queries, prepared statements, or ORM parameter abstractions.
  - FORBIDDEN: Raw string interpolation, `%`, `.format()`, f-strings, or string concatenation inside SQL statements.
  - Raw SQL in TypeScript/Node.js MUST use tagged template literals that parameterize automatically (e.g., <code>sql&#96;SELECT * FROM users WHERE id = ${userId}&#96;</code> via Prisma/Slonik).
- **OS Command Injection Defense**:
  - Avoid invoking OS shells (`/bin/sh`, `/bin/bash`, `cmd.exe`).
  - Python: FORBIDDEN: `shell=True` in `subprocess.Popen` or `subprocess.run()`. MUST pass argument lists with absolute or validated binary paths:
    ```python
    # Compliant
    subprocess.run(["/usr/bin/git", "status"], check=True, capture_output=True)
    ```
  - Node.js: FORBIDDEN: `child_process.exec()` with concatenated user input. MUST use `child_process.execFile()` with discrete argument arrays.
- **Cross-Site Scripting (XSS) & Template Injection**:
  - Direct HTML interpolation without cryptographically verified sanitization is FORBIDDEN.
  - React: FORBIDDEN: `dangerouslySetInnerHTML={{ __html: untrustedInput }}` without `DOMPurify.sanitize(input, { USE_PROFILES: { html: true } })`.
  - Jinja / Django: FORBIDDEN: `| safe` filter on user-controllable variables.
  - Template engines: FORBIDDEN: rendering user input as template source strings (Server-Side Template Injection / SSTI). Pass user data strictly as template context variables.

## 6. Unsafe Deserialization & Mass Assignment (OWASP A08 / API3)
- **Arbitrary Code Execution via Deserialization**:
  - FORBIDDEN: `pickle.loads()`, `yaml.load()` (without `yaml.SafeLoader` or `CSafeLoader`), `marshal.loads()`, `eval()`, `exec()`, `new Function()`, Java `ObjectInputStream.readObject()`, PHP `unserialize()`.
- **Strict Schema Validation & Mass Assignment Prevention (BOPLA)**:
  - All incoming JSON payloads MUST be validated against strict, schema-enforcing models (Zod in TypeScript, Pydantic in Python).
  - Schema parsers MUST reject or strip unrecognized/extraneous fields (`strip` or `forbid` extra keys).
  - FORBIDDEN: Blindly spreading request body objects into database insert/update operations:
    ```typescript
    // FORBIDDEN - Allows Mass Assignment of role, balance, isAdmin:
    await db.user.update({ where: { id }, data: req.body });

    // COMPLIANT - Explicit whitelist parsing:
    const updateSchema = z.object({
      displayName: z.string().min(1).max(50),
      bio: z.string().max(280).optional(),
    }).strict();
    const cleanData = updateSchema.parse(req.body);
    await db.user.update({ where: { id }, data: cleanData });
    ```

## 7. Authentication, Object-Level Authorization & Token Lifecycle
- **Broken Object-Level Authorization (BOLA / IDOR - OWASP API1)**:
  - Every endpoint accepting an entity ID (`/api/documents/:id`, `/api/orders/{id}`) MUST verify that the authenticated requester owns or is authorized to access that specific entity.
  - Authorization MUST be enforced within the database query itself via tenant or user ID scoping:
    ```python
    # Compliant: Scoped to requesting tenant
    document = db.session.query(Document).filter_by(id=doc_id, tenant_id=current_user.tenant_id).first()
    if not document:
        raise NotFoundException("Document not found")
    ```
- **Broken Function-Level Authorization (BFLA - OWASP API5)**:
  - Administrative operations (`DELETE`, `PATCH`, `/admin/*`) MUST verify user roles/permissions at the controller/middleware layer.
  - Hiding action buttons in the frontend UI (`{isAdmin && <DeleteButton />}`) provides zero security. Backend endpoints MUST reject unauthorized callers with `403 Forbidden`.
- **JWT Implementation & Verification Invariants**:
  - **Algorithm Pinning**: Token decoders MUST explicitly enforce expected algorithms (`algorithms=['RS256']` or `algorithms=['HS256']`).
  - Prohibit dynamic algorithm negotiation from the token header (prevents `alg: none` bypass and HMAC/RSA key confusion attacks).
  - Claims Validation: Decoders MUST strictly validate `exp` (expiration), `nbf` (not before), `iss` (issuer), and `aud` (audience).
  - Secrets: HMAC signing keys MUST possess at least 256 bits of entropy (32 random bytes).
  - Asymmetric Keys: RSA keys MUST be $\ge 2048$ bits; ECDSA MUST use P-256 or Ed25519.

## 8. Path Traversal & Safe File Handling
- **Canonical Path Traversal Defense**:
  - When accessing filesystem paths derived from user input, paths MUST be canonicalized using absolute path resolution (`Path.resolve()` in Node.js, `os.path.realpath()` in Python).
  - Path containment MUST be verified against the allowed root directory with an explicit path separator delimiter:
    ```python
    from pathlib import Path

    def safe_read_file(user_filename: str, base_dir: Path) -> bytes:
        # Prevent traversal via ../ or symlink escapes
        canonical_base = base_dir.resolve()
        target_path = (canonical_base / user_filename).resolve()
        
        # Invariant: canonical target must start with canonical base directory + separator
        if not target_path.is_relative_to(canonical_base) or not target_path.is_file():
            raise PermissionError("Access denied: path traversal detected")
        return target_path.read_bytes()
    ```
  - FORBIDDEN: Naive sanitization using `.replace("../", "")` (bypassed via `....//` or encoded `%2e%2e%2f`).
- **File Upload Hardening**:
  - User-supplied filenames MUST NEVER be used directly on disk. Store files using random UUIDs (`${crypto.randomUUID()}.dat`).
  - MIME-Type Verification: Inspect file magic bytes (`file-type` in Node, `python-magic` in Python); never trust client `Content-Type` headers or file extensions.
  - Execute Permissions: Stored upload directories MUST be mounted with `noexec` flags and served outside the executable web root.

## 9. Resource Exhaustion, ReDoS & Denial-of-Service Boundaries
- **Regular Expression Denial of Service (ReDoS)**:
  - FORBIDDEN: Polynomial or exponential backtracking regular expressions evaluated on untrusted user strings.
  - Vulnerable patterns: Nested quantifiers `(a+)+`, overlapping alternations `(a|a)+`, or unanchored repeated match groups `([a-zA-Z0-9]+)*$`.
  - Input strings evaluated by regular expressions MUST be length-capped (e.g., `input.slice(0, 1024)`).
  - Where regex complexity cannot be simplified, use linear-time non-backtracking engines (Google RE2) or configure explicit evaluation timeouts.
- **Request Body & Paging Bounds**:
  - Request body parsers MUST enforce strict byte caps (e.g., `express.json({ limit: '100kb' })`, upload limits `10MB`).
  - Listing endpoints MUST enforce maximum page limits (`max_limit <= 100`, default `20`). Unbounded queries (`SELECT * FROM logs`) are strictly prohibited.

## 10. Secrets & Sensitive Data Hygiene
- **Zero-Secret Invariant**:
  - NEVER commit passwords, private keys, API secrets, webhook signing keys, or authentication tokens to source control.
  - Configuration MUST be injected via environment variables (`process.env`, `os.environ`) with templates documented in `.env.example` containing empty values.
- **Sanitized Logging**:
  - Loggers MUST filter and redact sensitive headers (`Authorization`, `Cookie`, `X-Api-Key`) and payload fields (`password`, `token`, `secret`, `ssn`, `credit_card`).
  - Stack traces and internal database errors MUST NOT be returned in production HTTP error responses. Emit opaque error IDs to clients and log details internally.

## 11. Actionable Verification & Security Testing Playbook
- **Automated CI/CD Pipeline Gates**:
  - **Supply Chain & Vulnerability Audit**:
    ```bash
    # Node / TypeScript
    npm audit --audit-level=high
    # Python
    pip-audit --strict
    # Rust
    cargo audit
    ```
  - **Secret Detection Verification**:
    ```bash
    # Scan staged and historical commits for high-entropy secrets and API tokens
    trufflehog filesystem --fail --only-verified .
    ```
  - **SAST Rule Enforcement (Semgrep / Bandit / ESLint Security)**:
    ```bash
    semgrep scan --config "p/owasp-top-ten" --config "p/security-code-scan" --error
    ```
- **Runtime SSRF & DNS Rebinding Verification Test**:
  - Execute integration test suites against internal test vectors. The SSRF guard MUST reject:
    1. Cloud metadata: `http://169.254.169.254/latest/meta-data/`
    2. IPv6 loopback: `http://[::1]:8080/`
    3. IPv4-mapped IPv6 loopback: `http://[::ffff:127.0.0.1]:8080/`
    4. Decimal IP notation: `http://2130706433/` (`127.0.0.1` in decimal dword)
    5. 0s-TTL DNS rebinding domain (re-verifying socket connection failure)
- **HTTP Response Header Audit Command**:
  - Run automated curl verification against staging / production endpoints:
    ```bash
    curl -sI https://target-app.internal/healthz | grep -iE '(strict-transport-security|content-security-policy|permissions-policy|x-content-type-options|x-frame-options|referrer-policy)'
    ```
  - Verify that:
    1. `strict-transport-security` includes `max-age=63072000` and `includeSubDomains`.
    2. `content-security-policy` contains `frame-ancestors 'none'`, `form-action 'self'`, `base-uri 'self'`, and `object-src 'none'`.
    3. `permissions-policy` disables `camera`, `microphone`, `geolocation`, and `usb`.
    4. `x-content-type-options` is exactly `nosniff`.
