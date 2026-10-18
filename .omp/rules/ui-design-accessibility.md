---
name: ui-design-accessibility
description: Modern UI design system, WWDC fluid physics, responsive architecture (subgrid, container queries), APCA and WCAG 2.2 AA accessibility standards.
alwaysApply: true
---

# UI Design System, Visual Standards & Accessibility Guardrails

## 1. Design System Tokens & Color Engineering

### 1.1 Spacing Grid & Layout Scale
- **Grid Increment**: All margin, padding, gap, and dimension values MUST align strictly to a 4px/8px modular grid:
  - `4px` (`0.25rem`), `8px` (`0.5rem`), `12px` (`0.75rem`), `16px` (`1rem`), `24px` (`1.5rem`), `32px` (`2rem`), `48px` (`3rem`), `64px` (`4rem`).
- **FORBIDDEN Arbitrary Spacing**: NEVER use arbitrary magic-number margins or paddings (`padding: 13px; margin-top: 27px;`). If a layout requires micro-alignment, use sub-4px token `2px` (`0.125rem`) explicitly documented for border compensation.

### 1.2 Color Architecture & Modern CSS Functions
- **Semantic Color Tokens**: All colors MUST resolve through CSS custom properties or design tokens (`--surface-base`, `--surface-raised`, `--surface-overlay`, `--text-primary`, `--text-muted`, `--border-subtle`, `--accent-primary`, `--status-error`).
- **Color Space**: Token systems SHOULD leverage the `oklch` color space (`oklch(L C H)`) for uniform perceptual lightness across hues.
- **Dynamic Derivation with `color-mix()`**:
  - Derive surface tints, hover states, and focus rings dynamically using `color-mix()` rather than declaring discrete hex variants:
    ```css
    /* Hover state: 12% primary tint blended into background */
    --surface-hover: color-mix(in oklch, var(--accent-primary) 12%, var(--surface-base));
    /* Subtle border: 15% text color blended into base surface */
    --border-subtle: color-mix(in oklch, var(--text-primary) 15%, transparent);
    ```
  - NEVER use hardcoded opacity hex hashes (`#0000001a`) or brittle nested `rgba()` overrides.
- **Light/Dark Switching via `light-dark()`**:
  - Components supporting dual theme modes MUST use the native CSS `light-dark()` function paired with `color-scheme: light dark;`:
    ```css
    :root {
      color-scheme: light dark;
      --surface-base: light-dark(#ffffff, #0d1117);
      --text-primary: light-dark(#1f2328, #f0f6fc);
      --border-subtle: light-dark(rgba(0, 0, 0, 0.12), rgba(255, 255, 255, 0.14));
    }
    ```
  - NEVER duplicate full selector trees inside `@media (prefers-color-scheme: dark)` when `light-dark()` or semantic token swapping accomplishes identical scoping.

---

## 2. Modern CSS Layout Architecture

### 2.1 CSS Subgrid for Track Alignment
- **Nested Grid Track Participation**: Multi-card collections (pricing tables, product grids, dashboard cards) with variable internal contents (headers, descriptions, metrics, action footers) MUST use CSS Subgrid to maintain visual rhythm across rows:
  ```css
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    grid-auto-rows: auto;
    gap: 1.5rem;
  }
  .card-item {
    display: grid;
    grid-template-rows: subgrid;
    grid-row: span 4; /* header, content, metric, footer */
  }
  ```
- **FORBIDDEN Fixed Card Heights**: NEVER set static `height` or `min-height` on card bodies to force button alignment. Subgrid MUST handle track synchronization.

### 2.2 Container Queries (`@container`)
- **Component-Driven Responsiveness**: Reusable layout components (cards, widgets, navigation drawers) MUST define responsiveness relative to their parent container dimensions rather than global viewport width:
  ```css
  .widget-container {
    container-type: inline-size;
    container-name: widget;
  }
  @container widget (min-width: 420px) {
    .widget-layout {
      display: grid;
      grid-template-columns: 80px 1fr auto;
    }
  }
  ```
- **FORBIDDEN Viewport Coupling on Modular Components**: NEVER use `@media (min-width: ...)` inside self-contained widgets intended for placement in varying layout slots (e.g. sidebar vs full canvas).

### 2.3 Layout Stability & Cumulative Layout Shift (CLS)
- **Zero CLS Invariant**: Target CLS metric MUST be $\le 0.05$ (strict threshold $\le 0.1$).
- **Explicit Aspect Ratios**: Every `<img>`, `<video>`, `<iframe>`, and canvas element MUST declare explicit `width` and `height` attributes or CSS `aspect-ratio` to reserve layout boxes prior to network asset resolution:
  ```css
  .media-frame {
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
  }
  ```
- **Zero Horizontal Viewport Overflow**: Page root and container shells MUST prevent horizontal overflow:
  - Enforce `max-width: 100%`, `box-sizing: border-box`, and responsive track constraints (`minmax(0, 1fr)` instead of `1fr` inside flex/grid).
  - FORBIDDEN: Applying blanket `overflow-x: hidden` to `<body>` to mask uncontained overflowing children. Fix child layout boundaries directly.

---

## 3. Apple Fluid Interface Physics & Gesture Dynamics (WWDC 2018 Session 803)

### 3.1 Direct Manipulation & Instant Response
- **Immediate Pointer-Down Feedback**: Interactive elements MUST respond immediately on pointer-down/touch-start event ($t = 0\text{ms}$):
  ```css
  .touch-target:active {
    transform: scale(0.97);
    transition: transform 100ms cubic-bezier(0, 0, 0.2, 1);
  }
  ```
- **FORBIDDEN Release Latency**: NEVER delay feedback until pointer-up/click events.
- **Grab Point Anchor**: Drag gestures MUST maintain 1:1 displacement between pointer and initial grab offset. NEVER animate or snap an element's center point to the cursor upon drag commencement.

### 3.2 Analytical Spring Physics (No Static Easing on Interactive Objects)
- **Duration-Based Easing Prohibition**: Interactive animations driven by or interrupted by user touch MUST NOT use static cubic-Bézier durations (e.g. `transition: all 300ms ease-in-out`). They MUST use analytical second-order spring dynamics defined by Damping Ratio ($\zeta$) and Response period ($T$).
- **Apple Spring Parameters**:
  | Interaction Type | Damping Ratio ($\zeta$) | Response Period ($T$) | Behavior / Intent |
  | :--- | :---: | :---: | :--- |
  | **Reposition / Navigation (PiP, Tab Switch)** | `1.0` | `0.40s` | Critically damped. Zero bounce or overshoot. |
  | **Expandable Modal / Sheet (Tap Open)** | `1.0` | `0.35s` | Critically damped. Crisp resting without oscillation. |
  | **Drawer / Sheet (Flick / Momentum Gesture)** | `0.80` | `0.30s` | Underdamped. Subtle, controlled overshoot earned by velocity. |
  | **View Rotation / Orientation Change** | `0.80` | `0.40s` | Underdamped. Natural rotational momentum recovery. |
  | **Cancel / Revert to Initial Anchor** | `1.0` | `0.30s` | Critically damped snapback without vibration. |
- **Earned Momentum Invariant**: Bounciness ($\zeta < 1.0$) MUST be earned by user velocity ($|v_0| > 200\text{px/s}$). Static tap triggers MUST ALWAYS execute critically damped springs ($\zeta = 1.0$).

### 3.3 Continuous First-Derivative Velocity Handoff ($C^1$ Continuity)
- **Velocity Transfer**: When a drag gesture is released, the instantaneous velocity vector $(\mathbf{v}_x, \mathbf{v}_y)$ at release MUST be passed directly into the spring as its initial velocity ($v_0$).
- **FORBIDDEN Velocity Zeroing**: NEVER reset release velocity to $0$ on gesture termination. Setting $v_0 = 0$ creates a perceptible visual hitch / velocity discontinuity.
- **UIKit Normalized Relative Velocity Formula**:
  $$\text{relativeVelocity} = \frac{v_{\text{gesture}}}{x_{\text{target}} - x_{\text{current}}}$$

### 3.4 Momentum Projection
- **Projected Endpoint Determination**: Flicks and swipe releases MUST NOT snap to the geographically closest anchor to the release point. The target MUST be computed by projecting the resting coordinate under scroll-friction exponential decay:
  $$\mathbf{P}_{\text{projected}} = \mathbf{P}_{\text{release}} + \text{project}(\mathbf{v}, d)$$
  $$\text{project}(v, d) = \left(\frac{v}{1000.0}\right) \cdot \frac{d}{1.0 - d}$$
- **Deceleration Constants**:
  - `UIScrollView.DecelerationRate.normal`: $d = 0.998$ (standard momentum throw).
  - `UIScrollView.DecelerationRate.fast`: $d = 0.990$ (paged carousels, snapping cards).
- **Target Selection**: Determine the target anchor $\mathbf{T}_i$ minimizing Euclidean distance $\|\mathbf{T}_i - \mathbf{P}_{\text{projected}}\|$, then animate to $\mathbf{T}_i$ using the velocity-initialized spring.

### 3.5 Soft Boundaries & Rational Asymptotic Rubber-Banding
- **No Hard Wall Stops**: Displacements dragged past boundaries MUST NOT encounter an instantaneous clamp (`min/max`). They MUST undergo continuous progressive resistance (rubber-banding).
- **Apple Rational Asymptotic Decay Formula**:
  $$b(x, d, c) = \frac{x \cdot c \cdot d}{d + c \cdot x} = \left(1.0 - \frac{1.0}{\left(\dfrac{x \cdot c}{d}\right) + 1.0}\right) \cdot d$$
  - $x$: Absolute overshoot displacement past boundary ($\text{px}$).
  - $d$: Screen or viewport dimension along axis ($\text{px}$).
  - $c$: Resistance coefficient = `0.55` (iOS standard).
  - $b$: Rendered visual displacement ($\text{px}$).
- **Boundary Properties**:
  - Initial boundary derivative: $\left.\frac{db}{dx}\right|_{x=0} = c = 0.55$ (moves at 55% finger speed upon crossing boundary).
  - Asymptotic bound: $\lim_{x \to \infty} b(x) = d$ (never pulls element completely off-screen).
- **Interactive Interruption**: Animations MUST remain interruptible at any millisecond. When a user touches an element during motion, the animation MUST freeze at its live presentation frame without jumping to final coordinates.

---

## 4. Materials, Translucency & Rendering Performance

### 4.1 Frosted Glass & Material Polish
- **Material Specification**: Floating navigation bars, command palettes, and modal overlays SHOULD use Apple-grade materials:
  ```css
  .material-translucent-chrome {
    background-color: light-dark(rgba(255, 255, 255, 0.72), rgba(20, 20, 20, 0.72));
    backdrop-filter: blur(20px) saturate(180%);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    border-top: 1px solid light-dark(rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.12));
    border-bottom: 1px solid light-dark(rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.4));
  }
  ```
- **Translucency Hierarchy**: NEVER stack translucent `backdrop-filter` surfaces directly on top of other translucent `backdrop-filter` surfaces. Stacked blur kernels trigger exponential GPU fill-rate degradation.

### 4.2 Compositor & GPU Performance Constraints
- **GPU RenderPass Minimization**: `backdrop-filter` breaks single-pass compositor streaming by requiring an intermediate off-screen texture copy and multi-pass separable Gaussian blur passes.
- **FORBIDDEN Blur in Virtualized / Scrolling Items**: NEVER apply `backdrop-filter` inside elements repeated in lists, tables, feeds, or infinite-scroll views. Restrict blur to fixed/pinned singletons (top navigation header, bottom sheet, floating action dock).
- **Blur Radius Cap**: Blur radius MUST NOT exceed `20px` (`backdrop-filter: blur(20px)`). Sampling kernels exceeding 20px cause severe thermal and memory bandwidth degradation on mobile GPUs (Mali / Adreno).
- **The Backdrop Root Trap**: Be aware that properties establishing stacking contexts or paint containment (`contain: paint`, `will-change: transform`, `opacity < 1`, `mix-blend-mode`) create a **Backdrop Root**, isolating the backdrop filter from sampling ancestors.
- **FORBIDDEN Permanent `will-change`**: NEVER declare `will-change: backdrop-filter` or `will-change: transform` persistently. Apply `will-change` immediately before active property animation via JS and remove it on animation completion (`will-change: auto`).
- **Reduced Transparency Accessibility**:
  ```css
  @media (prefers-reduced-transparency: reduce) {
    .material-translucent-chrome {
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      background-color: light-dark(#ffffff, #18181b) !important;
    }
  }
  ```

---

## 5. Web Accessibility: WCAG 2.2 AA & APCA Standards

### 5.1 Interactive Touch & Pointer Targets (WCAG 2.2 SC 2.5.8 & Apple HIG)
- **Apple HIG Mobile Target Size (Mandatory Default)**: All interactive touch targets (buttons, links, form toggles, tab items) on touch devices MUST measure at least **$44 \times 44$ CSS pixels**.
- **WCAG 2.2 Level AA Minimum (SC 2.5.8)**: On pointer/desktop contexts, interactive controls MUST NOT measure less than **$24 \times 24$ CSS pixels**, unless:
  - Spacing Exception: A 24px diameter circle centered on the target bounding box does not intersect any adjacent target or target circle.
  - Inline Exception: The target is inline text inside a sentence or paragraph.
- **Visual vs Hit Target Decoupling**: If an icon visually measures $16 \times 16\text{px}$ or $20 \times 20\text{px}$, the hit area MUST be expanded to $\ge 44 \times 44\text{px}$ using padding or an invisible pseudo-element:
  ```css
  .icon-button {
    position: relative;
    width: 20px;
    height: 20px;
  }
  .icon-button::after {
    content: "";
    position: absolute;
    inset: -12px; /* Expands 20x20 to 44x44 click target */
  }
  ```

### 5.2 Keyboard Focus & Visibility (WCAG 2.2 SC 2.4.7, SC 2.4.11 & SC 2.4.13)
- **Focus Not Obscured (SC 2.4.11 Level AA)**: When a UI component receives keyboard focus, it MUST NOT be entirely obscured by sticky headers, floating banners, cookie bars, or fixed footers.
  - **Scroll Margin Guard**: Focusable inputs, buttons, and anchors MUST declare `scroll-margin` accounting for fixed navigation chrome:
    ```css
    :where(a, button, input, textarea, select, [tabindex="0"]) {
      scroll-margin-top: calc(var(--nav-header-height, 64px) + 16px);
      scroll-margin-bottom: calc(var(--sticky-footer-height, 0px) + 16px);
    }
    ```
- **Focus Appearance Standard (SC 2.4.13 Benchmark)**:
  - Focus rings MUST use `:focus-visible` (never show on pointer click unless input is text).
  - Ring MUST have an area $\ge 2\text{px}$ solid perimeter line around the component.
  - Ring MUST achieve a minimum contrast ratio of **$3:1$** against the unfocused state background AND adjacent colors.
  - Recommended pattern (high-contrast dual ring):
    ```css
    :focus-visible {
      outline: 2px solid var(--accent-primary);
      outline-offset: 2px;
    }
    ```
  - **FORBIDDEN Outline Removal**: NEVER use `outline: none` or `outline: 0` without an explicit, compliant `:focus-visible` replacement.

### 5.3 Dragging Movements Alternative (WCAG 2.2 SC 2.5.7 Level AA)
- **Non-Dragging Single-Pointer Alternative**: Any functionality operable via path-dependent dragging (e.g. Kanban card sorting, drag-to-reorder lists, slider scrubbers, swipe-to-delete) MUST provide an equivalent single-pointer (click/tap) interface:
  - Reorderable items MUST provide "Move Up" / "Move Down" action buttons or a position dropdown.
  - Sliders MUST allow direct numeric input or discrete increment/decrement step buttons (`+` / `-`).
  - Swiping actions MUST offer an accessible button menu or explicit action triggers.

### 5.4 Accessible Authentication (WCAG 2.2 SC 3.3.8 Level AA)
- **Cognitive Function Test Prohibition**: Authentication workflows MUST NOT rely exclusively on cognitive function tests (memorizing passwords without paste support, solving math equations, transcription puzzles/CAPTCHAs).
- **Mandatory Requirements**:
  - Password inputs MUST permit OS clipboard pasting (`paste` event NEVER blocked).
  - Provide WebAuthn (Passkeys / FaceID / TouchID) or email magic-link alternatives.
  - Object-recognition CAPTCHAs MUST provide audio or accessible non-cognitive alternatives.

### 5.5 Perceptual Contrast: APCA & WCAG Contrast Metrics
- **WCAG 2.1 AA Absolute Minimums**:
  - Normal text ($< 18\text{pt}$ / $24\text{px}$): Minimum **$4.5:1$** contrast ratio.
  - Large text ($\ge 18\text{pt}$ / $24\text{px}$ regular, or $\ge 14\text{pt}$ / $18.5\text{px}$ bold): Minimum **$3:1$** contrast ratio.
  - Essential UI components and graphical objects: Minimum **$3:1$** contrast ratio.
- **APCA (Accessible Perceptual Contrast Algorithm) Standards**:
  Design systems SHOULD target APCA Lightness Contrast ($|Lc|$) to account for spatial frequency and polarity asymmetry:
  | APCA Level ($|Lc|$) | Target Use Case | Required Typographical Constraints |
  | :--- | :--- | :--- |
  | **$Lc \ge 90$** | **Preferred Body Text** | Columns of continuous reading text. Minimum $14\text{px}$ (weight 400) or $18\text{px}$ (weight 300). |
  | **$Lc \ge 75$** | **Minimum Body Text** | Absolute floor for standard body text. Minimum $16\text{px}$ (weight 400) or $14\text{px}$ (weight 700). |
  | **$Lc \ge 60$** | **Content Text / Labels** | Subheadings, form labels, captions. Minimum $18\text{px}$ (weight 400) or $16\text{px}$ (weight 700). |
  | **$Lc \ge 45$** | **Large Headlines & Icons** | Large headings ($\ge 24\text{px}$ bold, $\ge 36\text{px}$ normal) and detailed semantic icons ($\ge 4\text{px}$ stroke). |
  | **$Lc \ge 30$** | **Spot / Incidental Text** | Disabled states, placeholders, secondary timestamps, solid UI buttons ($\ge 10\text{px}$). |
  | **$Lc < 15$** | **Imperceptible** | FORBIDDEN for any functional or structural UI element. |
- **Polarity Asymmetry Invariant**: Reverse polarity (light text on dark background) is prone to optical halation/irradiation. NEVER use thin font weights ($< 400$) for light text on dark backgrounds when $Lc > 85$.

### 5.6 Semantic HTML & Form Controls
- **Native Elements First**: Use native HTML tags (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<button>`, `<a>`, `<dialog>`).
- **Clickable Non-Buttons FORBIDDEN**: NEVER bind `onClick` or touch handlers to `<div>`, `<span>`, or `<li>` elements without:
  1. `role="button"` (or appropriate ARIA widget role).
  2. `tabindex="0"`.
  3. `onKeyDown` handlers responding to `Enter` and `Space`.
- **Form Association**: Every `<input>`, `<textarea>`, and `<select>` MUST be explicitly bound to a `<label>` via `for="id"` / `id` matching or wrapped within `<label>`. When visual label is absent, `aria-label` or `aria-labelledby` is REQUIRED.

---

## 6. Layout Stability & State UI Completeness

### 6.1 State Machine UI Architecture
Every data-driven or network-dependent UI component MUST implement an explicit 4-state visual machine:
1. **Loading State**:
   - Provide layout-matching skeleton placeholders with subtle shimmer (`animation: pulse 1.5s ease-in-out infinite`).
   - Skeletons MUST match loaded element dimensions to eliminate layout shift upon load.
2. **Empty State**:
   - MUST display a meaningful contextual icon, an explanatory header, supporting description, and a clear call-to-action (CTA) button to populate or recover data.
3. **Error State**:
   - MUST display a human-actionable error explanation (no raw code exceptions/JSON payloads), an error status token, and a "Retry" button linked to operation retry logic.
4. **Loaded / Success State**:
   - Render content cleanly with micro-feedback transitions (`opacity` + `transform`).

### 6.2 Reduced Motion Compliance
- Animations involving translation, scaling, or morphing MUST respect user vestibular preferences:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, ::before, ::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```

---

## 7. Strict Negative Constraints (Enforceable Invariants)

- **NEVER** use `outline: none` or `outline: 0` without declaring an explicit `:focus-visible` styling with $\ge 3:1$ contrast.
- **NEVER** build clickable `<div>`, `<span>`, or `<a>` elements missing valid `href` or accessible keyboard event bindings.
- **NEVER** hardcode ad-hoc hex color literals (`#3b82f6`) directly inside components; all colors MUST use semantic tokens.
- **NEVER** apply static cubic-Bézier durations to interactive, direct-manipulation gestures; use analytical springs ($\zeta, T$).
- **NEVER** set initial velocity $v_0 = 0$ upon gesture release; continuous first-derivative velocity handoff is mandatory.
- **NEVER** implement hard boundary clamps on swipe gestures; rubber-banding formula $b = (x \cdot c \cdot d) / (d + c \cdot x)$ MUST be applied.
- **NEVER** create touch targets smaller than $44 \times 44\text{px}$ on mobile viewports without hit-area pseudo-element expansion.
- **NEVER** rely exclusively on drag-and-drop operations without a single-pointer click/tap alternative (WCAG 2.2 SC 2.5.7).
- **NEVER** apply `backdrop-filter` inside recurring list items, table rows, or infinite scroll containers.
- **NEVER** exceed a `20px` blur radius on dynamic `backdrop-filter` surfaces.
- **NEVER** stack multiple translucent `backdrop-filter` layers directly on top of each other.
- **NEVER** block clipboard pasting on password or authentication inputs (WCAG 2.2 SC 3.3.8).
- **NEVER** hide or obscure focused elements behind sticky headers/footers; declare `scroll-margin` guards (WCAG 2.2 SC 2.4.11).

---

## 8. Verification & Audit Procedures

Before submitting frontend code, execute the following audit checklist:

1. **Automated Accessibility Testing**:
   - Run `axe-core` or Lighthouse Accessibility CLI: Zero violations permitted for WCAG 2.1 / 2.2 Level AA.
2. **Keyboard Navigation Walkthrough**:
   - Unplug/disable pointer. Tab through entire workflow using `Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc`.
   - Verify focus indicator is prominently visible at every step with $\ge 3:1$ contrast.
   - Verify focused elements do not scroll under sticky headers or overlays (`scroll-margin` check).
3. **Touch Target Size Inspection**:
   - Inspect all mobile buttons/links in DevTools Device Mode: Ensure computed bounding box (including pseudo-elements) is $\ge 44 \times 44\text{px}$.
4. **Contrast Verification**:
   - Measure text contrast against backgrounds using APCA tool or WCAG 2.2 contrast validator. Body text must satisfy $Lc \ge 75$ / $4.5:1$.
5. **Compositor & Layer Inspection**:
   - Open Chrome DevTools > Rendering > Enable "Paint flashing" and "Frame Rendering Stats".
   - Scroll page: Ensure no persistent full-page paint flashes caused by uncontained `backdrop-filter` or layout invalidations. Ensure steady 60fps/120fps scrolling.
6. **Reduced Motion & Reduced Transparency Verification**:
   - Emulate `prefers-reduced-motion: reduce` in DevTools Rendering panel: Verify animations instantly resolve without motion sickness triggers.
   - Emulate `prefers-reduced-transparency: reduce`: Verify translucent surfaces revert to solid opaque backgrounds.
