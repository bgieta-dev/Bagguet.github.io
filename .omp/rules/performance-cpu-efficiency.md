---
name: performance-cpu-efficiency
description: Production performance standards enforcing algorithmic efficiency, N+1 query elimination, CPU/memory optimization, and resource pooling.
alwaysApply: true
---
# Performance & CPU / Resource Efficiency Guardrails

## 1. Algorithmic Complexity, CPU Discipline & Thread Isolation
- **Asymptotic Complexity Invariant**:
  - NEVER write nested iterations over dynamic or unindexed collections that yield $O(N^2)$ or worse runtime.
  - Target lookups MUST use hash-indexed structures (`dict`, `Set`, `Map`) created outside iterative loops ($O(1)$ amortized lookups).
- **Main Thread & Event Loop Protection**:
  - NEVER execute CPU-bound work (> 10ms CPU time) on the main HTTP event loop or web request thread.
  - FORBIDDEN on the main event loop thread:
    - Password hashing and slow crypto (`bcrypt`, `argon2`, `scrypt`, PBKDF2).
    - Symmetric bulk encryption or cryptographic key generation.
    - Image manipulation and transcoding (`sharp`, `Pillow`, `jimp`).
    - Dynamic document/PDF rendering (`pdfkit`, `weasyprint`, `pdfmake`).
    - Synchronous compression (`zlib.gzipSync`, `tar`).
  - MUST offload CPU-bound tasks to background queues (Celery, BullMQ, Temporal) or isolated worker pools (`worker_threads` / `piscina` in Node.js, `concurrent.futures.ProcessPoolExecutor` in Python).
- **Event Loop Lag Monitoring (Node.js)**:
  - Services MUST initialize `perf_hooks.monitorEventLoopDelay({ resolution: 20 })`.
  - Production Latency Thresholds:
    - `p99` event loop lag MUST remain $< 20\text{ms}$ under standard load.
    - `p99` lag $> 50\text{ms}$ MUST trigger an automated latency alert.
    - `max` lag $> 100\text{ms}$ MUST cause health check degradation / circuit breaking to shed inbound traffic.
- **Container CPU Throttling & Thread Pool Sizing**:
  - Container CFS quota throttling ratio (`container_cpu_cfs_throttled_periods_total / container_cpu_cfs_periods_total`) MUST NOT exceed 5% ($0.05$).
  - In Node.js, `UV_THREADPOOL_SIZE` MUST NOT be set blindly; it MUST NOT exceed $2 \times \text{allocated vCPU}$ cores to avoid catastrophic CFS context-switching overhead.
  - In Python WSGI/ASGI servers (Gunicorn/Uvicorn), worker process count MUST NOT exceed $(2 \times \text{vCPU}) + 1$ for synchronous workers, or $1\text{–}2$ processes per vCPU for asynchronous event loop workers.

## 2. Database Query Discipline, N+1 Elimination & Index Design
- **Database Query Budgets & Timeouts**:
  - Standard OLTP endpoints MUST NOT execute more than 5 database queries per HTTP request.
  - Cumulative database query execution time per HTTP transaction MUST NOT exceed $50\text{ms}$ (target $p95 < 25\text{ms}$).
  - Production databases MUST configure explicit statement and lock timeouts:
    - `statement_timeout = 3000ms` for OLTP request connections.
    - `lock_timeout = 1500ms` to prevent lock cascades and thread starvation.
    - `idle_in_transaction_session_timeout = 5000ms` to prevent abandoned open transactions.
- **N+1 Elimination & Eager Loading**:
  - FORBIDDEN: Looping over records while traversing related foreign key, one-to-one, or many-to-many properties (`record.relation.field`, `await record.getRelation()`).
  - Mandatory ORM eager loading patterns:
    - **Django**: MUST use `select_related()` for OneToOne and ForeignKey joins; MUST use `prefetch_related()` (or `Prefetch` with filtered querysets) for ManyToMany and reverse ForeignKey relationships.
    - **SQLAlchemy**: MUST use `joinedload()`, `selectinload()`, or `subqueryload()` on model relationship paths.
    - **Prisma / TypeORM**: MUST specify explicit relation inclusion (`include: { relation: true }` or `relations: ['relation']`).
    - **GraphQL / API Batches**: MUST implement the DataLoader pattern with request-scoped batching and caching.
  - Continuous Integration Gate: Integration and API tests MUST assert exact query counts (e.g. `assertNumQueries` in Django, query count listener middleware in Prisma/Node) to block N+1 query regressions in CI.
- **Explicit Column Projections**:
  - FORBIDDEN: `SELECT *` or unrestricted ORM entity loads on wide tables containing large `TEXT`, `JSONB`, or `BLOB` fields.
  - Queries MUST project only needed columns via explicit projections (`.only('id', 'name')`, `.values(...)`, `select: { id: true, name: true }`).
- **Composite Index Design & The ESR Rule**:
  - Multi-column B-tree indexes MUST follow the **ESR (Equality, Sort, Range)** rule:
    1. **E (Equality)**: Columns tested with equality (`=`, `IS NULL`) MUST be placed first (leftmost).
    2. **S (Sort)**: Columns defined in `ORDER BY` MUST be placed second to eliminate in-memory sorting (`Using filesort` in MySQL, explicit `Sort` node in PostgreSQL).
    3. **R (Range)**: Columns tested with inequalities (`<`, `>`, `<=`, `>=`, `BETWEEN`, `LIKE 'prefix%'`) MUST be placed last.
  - **Covering Indexes**: High-throughput read queries MUST leverage covering indexes (`CREATE INDEX ... INCLUDE (col1, col2)`) to enable **Index Only Scans** without heap lookups.
  - **Partial Indexes**: Low-cardinality status flags (`is_active = true`, `deleted_at IS NULL`, `status = 'pending'`) MUST use partial/filtered indexes (`WHERE status = 'pending'`) to reduce index footprint by >90% and preserve RAM buffer cache.

## 3. Memory & Stream Lifecycle Management
- **Node.js Memory Leak Prevention**:
  - Unbounded In-Memory Caches FORBIDDEN: NEVER use bare `new Map()` or plain `{}` for caching across requests. Caches MUST use bounded LRU structures (e.g., `lru-cache`) with explicit `max` item counts, `maxSize` byte boundaries, and `ttl` eviction.
  - Event Listener Leaks: NEVER attach event listeners without deterministic removal. Handlers MUST pass an `AbortSignal` (`emitter.on('event', fn, { signal })`) or execute `emitter.off` / `removeEventListener` inside `try...finally` or cleanup hooks.
  - NEVER call `emitter.setMaxListeners(0)` or inflate listener limits to suppress memory leak warnings.
  - Closures: NEVER retain references to request/response contexts (`req`, `res`) or oversized buffers inside long-lived closures or singleton service containers.
- **Python Memory Management & Fragmentation**:
  - Destructor Prohibition: NEVER implement `__del__()` to manage sockets, file descriptors, or database connections. Resource acquisition MUST strictly use explicit context managers (`__enter__` and `__exit__`).
  - Memory Fragmentation Mitigation: Multi-threaded Python web/worker servers (FastAPI, Gunicorn, Celery) running on glibc MUST configure `MALLOC_ARENA_MAX=2` or preload `jemalloc` (`LD_PRELOAD=/usr/lib/x86_64-linux-gnu/libjemalloc.so`) to eliminate heap fragmentation and unbounded RSS growth.
  - Unbounded Memoization FORBIDDEN: NEVER use `@functools.lru_cache(maxsize=None)` or `@functools.cache` on functions taking dynamic or unbounded arguments. Explicit capacity limits MUST be declared (e.g., `@lru_cache(maxsize=1024)`).
- **Stream & Payload Processing**:
  - Multi-Megabyte Buffers FORBIDDEN: NEVER read entire files or unbounded HTTP bodies into memory (`file.read()`, `fs.readFileSync()`, `buffer.toString()`, `response.text()`).
  - Payloads $> 1\text{MB}$ MUST stream chunk-by-chunk via pipelines (`stream.pipeline()` in Node.js, `StreamingHttpResponse` / chunk generators in Python).
  - Streaming implementations MUST honor backpressure (pause on `write() === false`, resume on `'drain'`).

## 4. Connection Pooling, Network Timeouts & HTTP Keep-Alive
- **HTTP Keep-Alive Timeout Hierarchy**:
  - The Upstream-Downstream Timeout Hierarchy MUST be strictly maintained to prevent race conditions and intermittent `502 Bad Gateway` / `Connection reset by peer` errors:
    $$\mathtt{Backend\ headersTimeout} > \mathtt{Backend\ keepAliveTimeout} > \mathtt{Reverse\ Proxy\ Idle\ Timeout}$$
  - Specific Threshold Contract (for standard 60s proxy idle timeout):
    - Node.js backend:
      ```javascript
      server.keepAliveTimeout = 65000; // 65 seconds (> proxy 60s)
      server.headersTimeout = 66000;   // 66 seconds (> keepAliveTimeout)
      ```
    - NGINX reverse proxy:
      ```nginx
      upstream backend_pool {
          server 127.0.0.1:3000;
          keepalive 64;
          keepalive_timeout 60s; # < Node.js keepAliveTimeout
      }
      ```
- **Persistent HTTP Client Pooling**:
  - FORBIDDEN: Instantiating new HTTP client instances per outgoing request (`new http.Agent()`, `httpx.Client()`, `requests.Session()`).
  - Outbound requests MUST reuse shared client singletons with persistent TCP keep-alive socket pools.
- **PostgreSQL Connection Pooling (PgBouncer & SQLAlchemy)**:
  - **PgBouncer Mode**: High-concurrency transaction services MUST run in `pool_mode = transaction`.
  - **Prepared Statement Compatibility**:
    - If PgBouncer $\ge 1.21$ with `max_prepared_statements > 0`: Client statement cache sizes (e.g. `statement_cache_size` in `asyncpg`) MUST NOT exceed `max_prepared_statements`.
    - If PgBouncer $< 1.21$ or `max_prepared_statements = 0`: Client-side prepared statement caches MUST be explicitly disabled (`statement_cache_size=0` in `asyncpg`, `prepare_threshold=None` in `psycopg3`).
  - **SQLAlchemy Engine Pool Discipline**:
    - Engines MUST set `pool_pre_ping=True` to eliminate dead socket failures before query execution.
    - Engines MUST set `pool_recycle = 1800` (30 minutes) to retire connections prior to firewall/cloud NAT drops.
    - Total connection budget MUST satisfy:
      $$\text{Total Connections} = \text{Instances} \times \text{Workers} \times (\mathtt{pool\_size} + \mathtt{max\_overflow}) \le \mathtt{max\_connections}$$
      Standard default: `pool_size = 10`, `max_overflow = 5`.

## 5. Frontend Render Discipline & Bundle Optimization
- **Monolithic Dependency Imports FORBIDDEN**:
  - NEVER import barrel files from massive UI/utility packages (e.g., `import { debounce } from 'lodash'`, `import * as LucideIcons from 'lucide-react'`).
  - MUST import direct submodules (`import debounce from 'lodash/debounce'`) or configure compiler import optimizations.
- **Dynamic Code Splitting**:
  - Infrequently accessed routes, admin dashboards, modals, and heavy third-party dependencies (Monaco Editor, Chart.js, PDF rendering engines) MUST be lazily loaded via dynamic imports (`React.lazy(() => import(...))`).
- **Render Efficiency & Subscription Teardown**:
  - React `useEffect` hooks registering event listeners, WebSocket handlers, intervals (`setInterval`), or subscriptions MUST return a comprehensive cleanup teardown function.
  - Heavy calculations ($O(N)$ with $N > 100$) MUST be memoized with `useMemo`.
  - Component callbacks passed to memoized children MUST be stabilized with `useCallback`.
- **DOM Virtualization Invariant**:
  - Lists or tables rendering $> 100$ items MUST use windowed DOM virtualization (`@tanstack/react-virtual`, `react-window`) to limit mounted DOM elements and avoid DOM tree memory thrashing.

## 6. Verification & Automated Profiling Checklist
- **Query Budget Verification**:
  - Execute integration test suite with query counting enabled (`self.assertNumQueries(...)` or DB query counting middleware); reject any build exceeding 5 queries per single OLTP request.
- **Query Plan Analysis**:
  - Run `EXPLAIN (ANALYZE, BUFFERS)` on critical queries: ensure zero unindexed sequential scans (`Seq Scan`) on tables $> 10{,}000$ rows, and zero explicit `Sort` operations on endpoints with `ORDER BY ... LIMIT`.
- **Event Loop Lag Verification**:
  - Under synthetic load testing (e.g., k6, autocannon), verify `p99` event loop delay remains $< 20\text{ms}$ with zero samples exceeding $100\text{ms}$.
- **Memory Leak & Heap Verification**:
  - Execute soak tests ($> 1\text{ hour}$ under load) with Node.js `--inspect` or Python `tracemalloc`; assert that heap memory stabilizes without monotonic RSS upward drift.
