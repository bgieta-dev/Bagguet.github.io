---
name: apple-design
description: Apple interface design principles, fluid physics, spring animations, materials, optical typography, and direct manipulation for web interfaces.
---

# Apple Design

How to build web interfaces that feel like physical objects and extensions of the user, based on Apple WWDC design principles (*Designing Fluid Interfaces*, *Principles of Great Design*).

## 1. Response & Low Latency
- **Respond on pointer-down**: Highlight buttons instantly on press (`:active { transform: scale(0.97); }`). Never delay feedback until pointer release.
- **Continuous tracking**: Feedback must update 1:1 during gestures (drags, sliders, sheets), not just when released.
- **Zero latency**: Eliminate artificial debounces, transitions, and tap delays on direct manipulation paths.

## 2. Direct Manipulation & Grab Offset
- Touch/pointer and content move together 1:1.
- Respect grab offset: never snap element center to cursor on grab.
- Use Pointer Events with `setPointerCapture` to maintain tracking across boundaries.

## 3. Interruptibility (Most Critical Principle)
- Every animation must be interruptible and redirectable mid-flight.
- Animate from the live presentation value on screen, never logical target value.
- Avoid rigid CSS keyframes for interactive objects. Use spring physics that inherit and blend velocity.
- Decompose 2D movement into independent X and Y springs.

## 4. Springs Over Linear Transitions
- **Critically damped default**: `damping: 1.0`, `response: 0.3-0.4s` (no overshoot, smooth settling for standard UI).
- **Momentum bounce**: `damping: ~0.8`, `response: 0.3-0.4s` only when gesture carried momentum (flick/throw).
- Web mapping (Framer Motion / Motion): `type: 'spring', bounce: 0, duration: 0.4` for default; `bounce: 0.2` for flicks.

## 5. Velocity Handoff & Momentum Projection
- Pass pointer release velocity as spring initial velocity:
  `relativeVelocity = gestureVelocity / (targetValue - currentValue)`.
- Project resting position from velocity using exponential decay:
  `project(v) = (v / 1000) * d / (1 - d)` with `d ≈ 0.998`.
  Snap to target nearest projected point, not release point.

## 6. Spatial Consistency & Rubber-Banding
- Symmetrical paths: enter and exit along identical paths.
- Anchor origins: popovers and menus expand from triggering element (`transform-origin: trigger`), not screen center.
- Rubber-banding at boundaries: progressive resistance past edges instead of hard stops.
  `rubberband(overshoot, dim) = (overshoot * dim * 0.55) / (dim + 0.55 * abs(overshoot))`.

## 7. Materials, Vibrancy & Depth
- Translucent chrome: `backdrop-filter: blur(20px) saturate(180%)` with semi-transparent background (`rgba(255, 255, 255, 0.6)` or dark equivalent).
- Floating layers: content scrolls underneath; 1px subtle top border reflects light (`border-top: 1px solid rgba(255, 255, 255, 0.4)`).
- Never stack light translucent surfaces on light translucent surfaces.
- Materialize: animate blur radius and scale together on entry/exit.

## 8. Optical Typography & Sizing
- Size-specific tracking:
  - Display / large headings: negative tracking (`letter-spacing: -0.02em`).
  - Small text / body: neutral to slight positive tracking (`letter-spacing: 0` to `0.01em`).
- Inverse leading: tight line-height on large headings (`1.05-1.15`), comfortable leading on body (`1.5-1.6`).
- System font hierarchy: default to system font stack (`system-ui, -apple-system, BlinkMacSystemFont`).
- Layout units in `rem`/`em` to respect dynamic text scaling.

## 9. Reduced Motion & Accessibility
- `@media (prefers-reduced-motion: reduce)`: replace springs/slides with instant opacity cross-fades (150-200ms ease). Drop overshoot.
- `@media (prefers-reduced-transparency: reduce)`: increase opacity to solid, disable blur.
- `@media (prefers-contrast: more)`: solid backgrounds with defined high-contrast border.

## 10. Design Foundations
- **Purpose**: Build with intention; eliminate clutter.
- **Agency**: Forgiveness over friction; easy undo over frequent confirmation modals.
- **Simplicity**: Not empty minimalism. Reveal primary path first, secondary path one level deeper.
- **Craft**: Defensible spacing, alignment, and tactile polish.
