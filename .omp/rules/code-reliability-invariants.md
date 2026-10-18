---
name: code-reliability-invariants
description: Production code reliability, mathematical exactness, transactional integrity, defensive engineering, and test suite hygiene invariants.
alwaysApply: true
---
# Code Reliability, Mathematical Exactness & Test Integrity Guardrails

## 1. Financial, Pricing & Tax Mathematical Exactness (Zero-Drift Invariant)
- **Binary Floating-Point Prohibition**: NEVER use binary floating-point primitives (`float`, `double`, IEEE 754 `number` in JS/TS without fixed-point wrapper) for monetary quantities, tax rates, unit pricing, discounts, balances, invoice totals, or ledger entries.
- **Python Precision Rules**:
  - Instantiate `decimal.Decimal` strictly from string literals or integer representations (e.g., `Decimal("19.99")` or `Decimal(1999)`).
  - FORBIDDEN: `Decimal(19.99)` (imports IEEE 754 binary representation error).
  - Explicit Quantization: Quantize all monetary results to the target currency exponent before persistence or display using explicit rounding modes:
    ```python
    from decimal import Decimal, ROUND_HALF_UP, ROUND_HALF_EVEN
    # Commercial/invoice billing: ROUND_HALF_UP
    price = (subtotal * tax_rate).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    # Financial ledger / banking aggregation: ROUND_HALF_EVEN (Banker's Rounding)
    ledger_balance = total.quantize(Decimal("0.01"), rounding=ROUND_HALF_EVEN)
    ```
- **Java / JVM Precision Rules**:
  - FORBIDDEN: `new BigDecimal(0.1)`. MUST use `new BigDecimal("0.1")` or `BigDecimal.valueOf(0.1)`.
  - Division Invariant: All `BigDecimal.divide()` calls MUST specify `scale` and `RoundingMode` (e.g. `amount.divide(divisor, 4, RoundingMode.HALF_EVEN)`). Unscaled division throwing `ArithmeticException` under repeating decimals is strictly forbidden.
- **JavaScript / TypeScript Exactness**:
  - Monetary values MUST be stored and computed as integer minor currency units (cents, pence, yen: `1999` for `$19.99`) using `bigint` or integer `number` bounded by `Number.MAX_SAFE_INTEGER` ($9007199254740991$, $\approx \$90\text{ trillion}$).
  - Multi-decimal fractional arithmetic (interest, tiered tax rates) MUST use arbitrary-precision decimal libraries (`decimal.js`, `big.js`) or domain-specific money wrappers (`Dinero.js`).
- **Money Allocation & Remainder Distribution Invariant**:
  - Dividing a monetary total across $N$ parties or line items MUST NOT leave unallocated cents or produce fractional sum drift.
  - MUST implement Martin Fowler's Money Allocation Algorithm: distribute integer division quotient and allocate remaining minor units (remainder modulo $N$) one-by-one to line items until $\sum \text{shares} == \text{total}$.
- **Cross-Tier Symmetrical Invariant**:
  - Client-side calculation engines (configurators, cart totals) and backend billing engines MUST share or duplicate the identical quantization algorithm cent-for-cent. Backend rejection of frontend calculations due to rounding variance is a critical bug.

## 2. Database Transactions, Concurrency & Atomicity Boundaries
- **Explicit Atomic Boundaries**:
  - Any mutating operation modifying multiple rows, related entities, or interdependent tables MUST execute inside an explicit atomic database transaction (`transaction.atomic()` in Django, `db.$transaction()` in Prisma, `@Transactional` in Spring).
- **Prohibition of In-Transaction Network I/O (Dual-Write Anti-Pattern)**:
  - NEVER execute external network calls (payment gateway charges, email dispatch, webhook triggers, external HTTP RPCs) inside an active database transaction.
  - Rationale: External latency holds database row locks and connection pool slots, triggering pool exhaustion, cascade timeouts, and inconsistent dual-write states if commit fails post-network call.
  - Post-Commit Side Effects: Irreversible external calls MUST be registered via post-commit hooks:
    ```python
    # Python / Django
    transaction.on_commit(lambda: send_activation_webhook(order_id))
    ```
- **Transactional Outbox Pattern**:
  - Mutating operations that publish events to asynchronous message brokers (Kafka, RabbitMQ, SQS) MUST write the event to an internal `outbox` table within the same database transaction as the business entity mutation.
  - Event publishing MUST be handled asynchronously via Change Data Capture (CDC / Debezium) or a dedicated polling relay worker with at-least-once delivery semantics.
- **Concurrency Control & Race Condition Defenses**:
  - **Optimistic Concurrency Control (OCC)**: Entities subject to concurrent updates (inventory stock, document state, account balance) MUST include a monotonically increasing `version: integer` column.
    ```sql
    UPDATE inventory 
    SET quantity = quantity - :decrement, version = version + 1 
    WHERE id = :id AND version = :current_version;
    ```
    If rows affected == 0, transaction MUST abort and either return `409 Conflict` or retry with exponential backoff.
  - **Pessimistic Locking**: High-contention balance mutations requiring strict serial consistency MUST use `SELECT ... FOR UPDATE` with `NOWAIT` or `SKIP LOCKED`. Unbounded blocking lock waits are strictly forbidden.
  - Lock Acquisition Ordering: When acquiring multiple locks in a single transaction, resources MUST be sorted and acquired in deterministic primary-key order to eliminate circular deadlocks.

## 3. Mutating API Idempotency (IETF draft-ietf-httpapi-idempotency-key-header)
- **Mandatory Idempotency Keys**:
  - All mutating HTTP endpoints (`POST`, `PATCH`) executing financial transactions, order creation, state changes, or asynchronous job submissions MUST support and enforce the `Idempotency-Key` header (`sf-string` syntax per RFC 8941).
- **3-Phase Lifecycle State Machine**:
  - Idempotency records MUST track three distinct states: `IN_FLIGHT`, `COMPLETED`, `FAILED`.
  - Database Schema Invariant:
    ```sql
    CREATE TABLE idempotency_records (
        key VARCHAR(255) NOT NULL,
        tenant_id VARCHAR(64) NOT NULL,
        request_fingerprint VARCHAR(64) NOT NULL,
        status VARCHAR(32) NOT NULL, -- 'IN_FLIGHT', 'COMPLETED', 'FAILED'
        response_status_code INT NULL,
        response_headers JSONB NULL,
        response_body JSONB NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        PRIMARY KEY (tenant_id, key)
    );
    ```
- **Request Fingerprinting & Conflict Handling**:
  - Compute `request_fingerprint = SHA256(HTTP_METHOD + PATH + CALLER_ID + CANONICAL_BODY)`.
  - **Collision / Payload Mismatch**: If an `Idempotency-Key` exists and its stored `request_fingerprint` does NOT match the incoming request fingerprint, IMMEDIATELY return `422 Unprocessable Content` (or `400 Bad Request`) with RFC 9457 Problem Details indicating key reuse with differing parameters.
  - **Concurrent In-Flight Request**: If a request arrives with an existing key in `IN_FLIGHT` state, return `409 Conflict` (or wait up to a bounded lock timeout).
  - **Replay Execution**: If the key status is `COMPLETED`, NEVER re-execute domain logic. Replay stored `response_status_code`, headers, and `response_body` with response header:
    ```http
    Idempotency-Replay: true
    ```
- **Retention & Time-to-Live (TTL)**:
  - Idempotency records MUST have an explicit expiration time (default minimum 24 hours, recommended 7 days).
  - Expired records MUST be purged automatically via database TTL index or scheduled vacuum job.

## 4. Defensive Error Handling, Fault Tolerance & Resiliency
- **Prohibition of Silent Failure & Error Swallowing**:
  - FORBIDDEN: Bare `except: pass`, `catch (e) {}`, empty promise `.catch(() => {})`, or logging an error without rethrowing or returning an explicit error domain response.
  - Every error boundary MUST either recover cleanly with documented fallback value or rethrow with preserved causality.
- **Causality-Preserving Exception Chaining**:
  - Original stack traces and root causes MUST never be truncated:
    - Python: `raise DomainSpecificError("Failed to charge customer") from original_exc`
    - TypeScript / JavaScript: `throw new DomainError("Failed to charge customer", { cause: originalError })`
    - Java: `throw new DomainException("Failed to charge customer", originalException);`
- **RFC 9457 Problem Details Compliance**:
  - HTTP API error payloads MUST return `Content-Type: application/problem+json` with standard RFC 9457 fields:
    ```json
    {
      "type": "https://api.example.com/errors/insufficient-funds",
      "title": "Insufficient Funds",
      "status": 422,
      "detail": "Account balance of $12.50 is lower than required charge of $25.00.",
      "instance": "/transactions/tx_1092847",
      "errors": [
        {
          "detail": "Value exceeds current ledger balance",
          "pointer": "#/charge/amount"
        }
      ]
    }
    ```
- **Exponential Backoff with Full Jitter**:
  - Re-executing failed network requests or optimistic lock collisions MUST use Marc Brooker's Full Jitter algorithm:
    $$T_{\text{sleep}} = \text{random\_between}(0,\, \min(T_{\text{max}},\, T_{\text{base}} \times 2^{\text{attempt}}))$$
  - FORBIDDEN: Deterministic exponential backoff (causes synchronized thundering herd spikes) and bare linear retry intervals.
  - Defaults: $T_{\text{base}} = 100\text{ ms}$, $T_{\text{max}} = 30\text{ s}$, max attempts $= 3$ to $5$.
  - Retry Classification Matrix:
    - RETRY: HTTP 429 (Too Many Requests, respecting `Retry-After`), 502, 503, 504, TCP connection resets, transient DB lock deadlocks.
    - NEVER RETRY: HTTP 400, 401, 403, 404, 405, 422 (non-transient client/validation failures).
- **Circuit Breaker Invariant**:
  - All outgoing inter-service RPCs, microservice HTTP clients, and external SaaS endpoints MUST be wrapped in a circuit breaker (e.g. Resilience4j, opossum, pybreaker).
  - Standard Production Configuration:
    - **Sliding Window**: Count-based window of 50 to 100 requests.
    - **Minimum Calls**: Minimum 20 calls before calculating failure rate.
    - **Failure Rate Threshold**: $\ge 50\%$ failures trips breaker from `CLOSED` to `OPEN`.
    - **Slow Call Threshold**: Calls exceeding $2000\text{ ms}$ counted as failures if slow call rate $\ge 50\%$.
    - **Open State Duration**: $10\text{ s}$ to $60\text{ s}$ wait duration before entering `HALF-OPEN`.
    - **Half-Open Trial**: Permits 5 to 10 probe requests. Any failure transitions immediately back to `OPEN`; $100\%$ success transitions back to `CLOSED`.
- **Cancellation Deadlines & Timeout Propagation**:
  - Every remote network request, database query, and worker task MUST have an explicit bounded timeout.
  - Upstream request deadlines MUST be propagated downstream (`context.Context` in Go, `AbortSignal.timeout(ms)` in Node, timeout tuples in Python: `timeout=(connect_seconds, read_seconds)`).

## 5. Test Suite Integrity, Hermetic Isolation & Zero Mock Bypass
- **Zero-Skip & Zero-Focus Enforcement**:
  - FORBIDDEN in committed code:
    - Test skip flags: `test.skip`, `it.skip`, `describe.skip`, `xit`, `xdescribe`, `@unittest.skip`, `@pytest.mark.skip` (unless attached to an open issue URL and expiring tag).
    - Test focus flags: `test.only`, `it.only`, `describe.only`, `fit`, `fdescribe`.
- **Zero Tautological & Dummy Assertions**:
  - FORBIDDEN in all test suites:
    - Trivial truth assertions: `assert 1 == 1`, `expect(true).toBe(true)`, `expect(result).toBeTruthy()`.
    - Asserting mock returns against mock configuration: `mock.return_value = 5; assert mock() == 5`.
    - Assertions missing payload checks: `expect(response.status).toBe(200)` without verifying the body contents.
  - Invariant: Every test MUST include at least one concrete assertion validating output data structure, mutated state, or error classification that would fail if the implementation were a stub.
- **Clock Virtualization & Time Determinism**:
  - FORBIDDEN: `time.sleep()`, `setTimeout()`, `Thread.sleep()` in test suites to await asynchronous results.
  - MUST use event-driven polling with bounded timeouts (`waitFor()`, `eventually()`, `asyncio.wait_for()`).
  - Time-dependent tests (expirations, TTLs, token renewal, scheduling) MUST mock system clocks deterministically:
    - Python: `time-machine` or `freezegun`.
    - JavaScript / TypeScript: `vi.useFakeTimers()` / `vi.setSystemTime()` or `jest.useFakeTimers()`.
    - Java / Go: Inject mockable `Clock` interfaces (`java.time.Clock.fixed()`).
    - Teardown Invariant: Clock virtualization MUST be restored in test teardown (`vi.useRealTimers()`, context managers).
- **Zero Business Engine Mock Bypass**:
  - Tests validating core domain pricing, tax rules, accounting reconciliations, state machines, and business rules MUST execute against production implementation code.
  - Mocking is permitted strictly at external I/O boundaries (HTTP transport, hardware devices, external third-party SDKs, database network drivers). NEVER mock the domain under test.
- **Hermetic Isolation & State Hygiene**:
  - Test order independence: Tests MUST pass in random execution order (`pytest --randomly-seed=...`, `jest --randomize`).
  - Test database isolation: Every test run MUST isolate its mutations using transactional rollback per test case, unique ephemeral tenant IDs, or isolated container databases (Testcontainers). Shared mutable global state across test runs is strictly forbidden.

## 6. Actionable Verification & CI Audit Commands
Execute the following verification checks in CI to enforce these invariants:

```bash
# 1. Audit for skipped or focused tests in repository
git grep -En "(test\.skip|it\.skip|describe\.skip|test\.only|it\.only|describe\.only|xit\(|fit\()" -- "tests/**" "*.test.*" "*.spec.*"
git grep -En "(@pytest\.mark\.skip|@unittest\.skip)" -- "tests/**"

# 2. Audit for bare excepts and empty catch blocks
git grep -En "except\s*:" -- "*.py"
git grep -En "catch\s*\([a-zA-Z0-9_]*\)\s*\{\s*\}" -- "*.ts" "*.js" "*.tsx" "*.jsx"

# 3. Audit for float-based Decimal instantiation in Python
git grep -En "Decimal\([0-9]+\.[0-9]+\)" -- "*.py"

# 4. Audit for bare sleep in test suites
git grep -En "(time\.sleep\(|setTimeout\(|Thread\.sleep\()" -- "tests/**" "*.test.*" "*.spec.*"

# 5. Audit for tautological assertions
git grep -En "(expect\(true\)\.toBe\(true\)|assert 1 == 1|assert True)" -- "tests/**" "*.test.*" "*.spec.*"
```