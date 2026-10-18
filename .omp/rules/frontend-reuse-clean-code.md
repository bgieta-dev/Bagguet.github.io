---
name: frontend-reuse-clean-code
description: Mandatory frontend code reuse, DRY architecture, single source of truth, and elimination of redundant components, hooks, and utility functions.
alwaysApply: true
---
# Frontend Code Reuse, DRY Architecture & Single Source of Truth

Strict engineering standard for frontend codebases. Zero redundancy, enforced single source of truth (SSOT), headless primitive composition, automated dead-code elimination.

---

## 1. Search-Before-Write Protocol (Mandatory Discovery)

Prior to creating ANY new UI component, hook, helper, type, or style definition:
1. **Audit Existing Registries**:
   - Primitives: `src/components/ui/`, `src/components/common/`, `src/components/primitives/`.
   - Feature Blocks: `src/features/**/components/`, `src/components/patterns/`.
   - Hooks: `src/hooks/`, `src/features/**/hooks/`.
   - Utilities: `src/lib/`, `src/utils/`.
   - Types & Contracts: `src/types/`, `src/api/`, `src/schemas/`.
2. **Mandatory Search Execution**:
   - Scan tokens, names, and concepts via `grep` or `glob` before writing code.
   - Search for semantic equivalents, not just identical names (e.g. searching "formatDate" when `formatTimestamp` or `intl` exists).
3. **Hard Duplication Stop**:
   - If matching utility/component exists: MUST reuse or extend via standard variant/slot.
   - FORBIDDEN: Re-implementing existing helpers (date/time formatters, currency math, `cn()` class merging, debounce/throttle, storage synchronization, click-outside handlers, media query hooks, custom API fetch wrappers).

---

## 2. Component Composition Over Duplication & Inheritance

### A. Headless Primitives & The `asChild` Slot Pattern
- **Replace Polymorphic `as` Props**: FORBID dynamic `as="a"` or `as={Link}` string/component props. Use `@radix-ui/react-slot` (`Slot` / `asChild`) to eliminate generic type gymnastics and invalid DOM trees (e.g. `<a>` nested inside `<button>`).
- **Implementation Contract**:
  ```tsx
  import * as React from "react";
  import { Slot, Slottable } from "@radix-ui/react-slot";
  import { type VariantProps } from "class-variance-authority";
  import { cn } from "@/lib/utils";
  import { buttonVariants } from "./button.variants";

  export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
      VariantProps<typeof buttonVariants> {
    asChild?: boolean;
    leftIcon?: React.ReactNode;
  }

  export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ asChild = false, variant, size, className, leftIcon, children, ...props }, ref) => {
      const Comp = asChild ? Slot : "button";
      return (
        <Comp ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props}>
          {leftIcon && <span className="mr-2 inline-flex shrink-0">{leftIcon}</span>}
          <Slottable>{children}</Slottable>
        </Comp>
      );
    }
  );
  Button.displayName = "Button";
  ```
- **Invariants**:
  - `asChild` consumers MUST pass a single valid React element child. Never pass bare text, fragments, or multiple siblings into an `asChild` element.
  - Custom child components passed into `asChild` MUST forward refs (`React.forwardRef` or React 19 `ref` prop) and spread `...props` to avoid dropping ARIA attributes (`aria-expanded`, `aria-controls`) and event chains.
  - Event handler chaining: Child handlers execute first. Slots must respect `event.defaultPrevented` before executing slot-level triggers.

### B. Compound Components Over Monolithic Props
- Decompose complex UI widgets into context-driven compound primitives (`<Select><Select.Trigger /><Select.Portal><Select.Content><Select.Item /></Select.Content></Select.Portal></Select>`).
- FORBID massive configuration objects and bloated prop bags (e.g. `<Table config={{ enableSorting: true, headers: [...], renderCell: () => ... }} />`).
- Expose state via Compound Context; allow consumer control over internal layout via slots and compound children.

### C. Class Merging & Variant Authority (CVA + `tailwind-merge`)
- **Single Style Source of Truth**: All component visual variants MUST use `class-variance-authority` (`cva`).
- **Deterministic Merging**: All dynamic class compositions MUST pass through `cn(...)` (`clsx` + `tailwind-merge`).
  ```ts
  import { clsx, type ClassValue } from "clsx";
  import { twMerge } from "tailwind-merge";

  export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
  }
  ```
- FORBIDDEN: Raw string interpolation (`className={`base-btn ${isActive ? 'active' : ''}`}`) or raw `clsx` without `twMerge` (causes CSS cascade collisions when overriding padding, font size, or colors).
- FORBIDDEN: Forking components to create minor styling variances (e.g. creating `AdminCard.tsx` from `UserCard.tsx`). Add a variant key to CVA definition or compose via children slots.

---

## 3. Single Source of Truth (SSOT) Architecture

### A. Centralized Code Placement
| Artifact Category | Canonical Directory | Rule & Constraints |
| :--- | :--- | :--- |
| **Pure Utilities** | `src/lib/` or `src/utils/` | Zero JSX, zero React hooks, side-effect free, 100% deterministic unit tests. |
| **Custom Hooks** | `src/hooks/` | Headless state/effect logic only. Zero DOM/JSX output. |
| **Atomic UI Primitives** | `src/components/ui/` | Design system building blocks (Button, Input, Dialog, Tooltip). Agnostic to domain data models. |
| **Shared Domain Components** | `src/components/patterns/` | Reusable multi-primitive composites (DataTable, FilterBar, AddressForm). |
| **Feature-Specific Logic** | `src/features/<feature>/` | Encapsulated routes/pages. Import from shared registries; export only designated entry components. |
| **Domain Types & Schemas** | `src/types/`, `src/schemas/` | Single definition of truth for entities, DTOs, and state unions. |

### B. Design Tokens
- Tokens MUST originate from centralized configuration (CSS custom properties, Tailwind `@theme` directive, or design token definitions).
- FORBIDDEN: Arbitrary magic values (`w-[347px]`, `text-[#3b82f6]`, `m-[13px]`) when canonical spacing, color, or sizing tokens exist in the theme scale.

### C. API Contracts & Domain Models
- Client API contracts MUST synchronize with backend specifications (OpenAPI, tRPC, or Zod schemas).
- Type derivation via inference: `type User = z.infer<typeof UserSchema>;`.
- FORBIDDEN: Hand-written parallel TypeScript interfaces that duplicate backend schemas or API response types across component files.
- **TanStack Query / SWR Keys**: Centralize query keys and query functions into query factories:
  ```ts
  export const userQueries = {
    all: () => ["users"] as const,
    detail: (id: string) => [...userQueries.all(), id] as const,
    posts: (id: string, filter: PostFilter) => [...userQueries.detail(id), "posts", filter] as const,
  };
  ```
- FORBIDDEN: Ad-hoc inline string query keys (e.g. `useQuery({ queryKey: ["user", id], ... })`) scattered across components.

---

## 4. Extraction Thresholds & Anti-Abstraction Guardrails

### A. The Rule of Three & AHA Balance
- **0–1 Duplications (1–2 call sites)**: Tolerate mild local repetition. Avoid premature abstraction. Ensure the domain concept is stable before generalizing.
- **2+ Duplications (3+ call sites)**: MANDATORY extraction.
  - Extract repeated JSX structures into a reusable or compound component.
  - Extract repeated state/lifecycle pipelines into a custom hook.
  - Extract repeated data transformation or formatting pipelines into a pure utility function.

### B. Complexity & Prop-Bloat Guardrails
- Shared components MUST NOT become kitchen-sink monstrosities.
- **Anti-Pattern Limit**: If a component has >5 boolean toggle flags (`showIcon`, `isCompact`, `withBorder`, `dense`, `enableActions`), the abstraction is flawed.
- **Correction**: Refactor immediately to Compound Components, children slots, or Render Props instead of adding further conditional branches.
- Maximum cyclomatic complexity per component render function: 10. Split compound parts when exceeded.

---

## 5. Automated Dead-Code Detection & Code Hygiene

### A. Whole-Graph Static Analysis (Knip / Depcheck)
- Enforce automated whole-repo dead code detection in CI:
  - `knip --production --strict`
  - Treat `unlisted` (ghost/phantom dependencies) as Severity 0 build blockers.
  - Treat `unused dependencies` and `unused files` as build-failing errors.
  - Flag unused exports and dead types:
    ```jsonc
    // knip.json
    {
      "$schema": "https://unpkg.com/knip@latest/schema.json",
      "entry": ["src/index.tsx!", "src/main.tsx!"],
      "project": ["src/**/*.{ts,tsx}!"],
      "ignoreExportsUsedInFile": {
        "interface": true,
        "type": true
      },
      "rules": {
        "files": "error",
        "dependencies": "error",
        "unlisted": "error",
        "exports": "error",
        "types": "warn"
      }
    }
    ```

### B. Barrel File & Re-export Restrictions
- FORBID massive root barrel files (`src/index.ts` re-exporting every component and utility across the app) in internal applications.
- Root barrel files destroy bundler tree-shaking, balloon memory during compilation, create cyclic dependency graphs, and mask dead exports from static analysis tools.
- Prefer direct subpath imports: `import { Button } from "@/components/ui/button";`.

---

## 6. Clean Cutover & Migration Protocol

When refactoring, centralizing, or replacing existing code:
1. **Atomic Sweep**:
   - Update 100% of consumer call sites across the codebase in the same changeset.
   - Delete replaced legacy implementations immediately.
2. **Zero Shim Policy**:
   - FORBIDDEN: Retaining wrapper shims, `@deprecated` re-export aliases, or compatibility bridges in application code.
   - FORBIDDEN: Commented-out dead code blocks, orphan mock files, or disabled test suites.
3. **Verification Checklist**:
   - [ ] No duplicate type definitions between modules.
   - [ ] All styling overrides use `cn()` with `tailwind-merge`.
   - [ ] No orphan components or unreferenced hooks remain in the repository.
   - [ ] Zero unlisted or phantom dependencies imported.
   - [ ] Type check (`tsc --noEmit`) passes cleanly with zero missing or obsolete imports.

