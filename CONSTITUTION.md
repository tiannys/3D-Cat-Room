# Project Constitution: Browser-Based 3D Interactive Cat Room

**Version:** 1.0.0  
**Status:** Active  
**Last Updated:** 2026-08-15  

---

## Preamble

This Constitution defines the non-negotiable architectural principles, quality standards, software boundaries, and governance protocols for the **Browser-Based 3D Interactive Cat Room** project. Every contributor, pull request, and design decision must strictly adhere to these rules. The primary goal is to build an engaging, maintainable, performant, accessible, and robust 3D interactive application while eliminating unnecessary dependencies and architectural complexity.

---

## Core Principles

### Principle 1: Modular Separation of Concerns

The codebase MUST enforce a strict decoupled five-layer architecture. No single module shall cross domain boundaries.

```
                   +---------------------------------------+
                   |       2D UI Overlay (HTML/DOM)        |
                   |   (Accessibility, ARIA, Controls)    |
                   +-------------------+-------------------+
                                       | Events / Commands
                                       v
+------------------+         +---------+---------+         +------------------+
|   Input & Event  |         |   Scene & World   |         |   Cat Behavior   |
|     Handling     +-------->+    State Logic    +<--------+    Engine (AI)   |
|  (Raycasts/Keys) | Action  | (Entities/Spatial)| Action  | (FSM/Needs/Path) |
+------------------+         +---------+---------+         +------------------+
                                       | State Snapshots
                                       v
                   +-------------------+-------------------+
                   |     Rendering Engine (WebGL/3D)      |
                   |    (Three.js View / Shaders / Cam)    |
                   +---------------------------------------+
```

1. **Rendering Engine (View Layer):** Responsible *only* for WebGL/Three.js scene graph presentation, cameras, materials, lighting, particle effects, and animations. Must remain stateless regarding game rules and AI logic.
2. **Scene & World State Logic (Domain Model):** Manages room spatial layout, object transforms, physics collision primitives, placement validation, and entity registries. Has zero direct knowledge of WebGL render loops or DOM elements.
3. **Cat Behavior Engine (Agent AI):** Encapsulates cat decision-making, mood/needs parameters (hunger, energy, playfulness), state machines (idle, sleeping, playing, exploring, stalking), and pathfinding algorithms. Receives world state snapshots and produces intent/actions.
4. **Input & Event Handling:** Intercepts pointer events, touch inputs, raycasting requests, and keyboard shortcuts. Translates raw input events into high-level domain actions (e.g., `PetCat`, `MoveToy`, `PlaceFurniture`).
5. **UI Overlay & Control Concerns (2D DOM):** Provides standard HTML/CSS accessible controls (dialogs, toolbars, settings, status indicators). Communicates with the domain core via clean event busses or state observers.

---

### Principle 2: Deterministic & Frame-Independent State Logic

1. **Fixed Timestep Simulation Loop:** All logic, physics updates, cat AI ticks, and state mutations MUST execute on a fixed simulation timestep (e.g., 60 Hz / 16.66ms delta ticks).
2. **Render Interpolation:** Render frame updates (`requestAnimationFrame`) MUST decouple from state ticks, using alpha interpolation for visually smooth movement across variable monitor refresh rates (60Hz, 120Hz, 144Hz+).
3. **Deterministic Randomness:** Cat behavioral choices involving probability MUST utilize seedable Pseudo-Random Number Generators (PRNG) to ensure reproducible simulation states during testing and debugging.

---

### Principle 3: Accessibility-First Non-3D Interface (A11y)

The application MUST be fully usable and navigable by users relying on screen readers, keyboard-only input, or high-contrast visual modes.

1. **DOM Parity:** Every interactive object or trigger in the 3D canvas MUST have a corresponding structured DOM equivalent (button, slider, or live region) within an accessible 2D overlay.
2. **Keyboard Navigation & Focus Management:** Logical `tabindex` ordering, visible focus rings, and explicit hotkey management MUST be present across all UI controls and virtual object selectors.
3. **ARIA & Screen Reader Announcements:** State changes in the room (e.g., "Cat is now sleeping on the rug", "Toy placed near food bowl") MUST be broadcast via `aria-live` regions.
4. **Contrast & Reduced Motion:** The 2D UI MUST comply with WCAG 2.1 AA standards for color contrast. Respect `prefers-reduced-motion` media queries by providing options to tone down camera swings and particle effects.

---

### Principle 4: Responsive Performance & Resource Budgets

1. **Target Frame Rates:** Maintain a steady 60 FPS on standard hardware (integrated GPUs and modern mobile devices).
2. **Asset Budgets:**
   - Total initial bundle size (gzipped code + initial 3D assets): ≤ 5 MB.
   - Geometry limits: Total scene polygon count ≤ 100,000 triangles; Cat model ≤ 15,000 triangles.
   - Textures: Textures compressed with KTX2/BASIS or optimized WebP/PNG formats with texture atlasing where appropriate.
3. **Memory Management & Garbage Collection:**
   - Object pooling MUST be used for frequent allocations (particles, pathfinding nodes, temporary vectors).
   - Strict disposal routines MUST be executed for WebGL geometries, textures, materials, and event listeners upon unloading or object removal.

---

### Principle 5: Minimal Dependencies & Anti-Complexity

1. **Zero Unnecessary Packages:** Do NOT introduce external libraries or frameworks for utilities achievable with modern native Web APIs (e.g., native DOM, native fetch, lightweight event emitters, Web Audio API).
2. **Carefully Evaluated Core Stack:**
   - **3D Library:** Three.js (or WebGL native wrapper) as the primary rendering engine.
   - **Build Tooling:** Vite for minimal overhead, fast dev server, and native ES module bundling.
   - **Language:** TypeScript for compile-time safety and strict contract enforcement.
3. **Composition Over Hierarchy:** Avoid deeply nested inheritance chains or over-engineered Entity Component System (ECS) abstractions unless the scale explicitly demands it. Prefer simple function composition and typed interfaces.

---

### Principle 6: Automated Testing & Quality Gates

Code Quality is maintained through multi-tiered automated verification:

1. **Unit Tests (Target: ≥ 80% coverage on core logic):**
   - Cat behavior FSM state transitions.
   - Pathfinding algorithms and grid navigation.
   - Needs decay and mood calculations.
   - Event translation and input parser logic.
   - Must run in headless Node/Vitest environments without WebGL bindings.
2. **Integration Tests:**
   - Interaction pipeline tests (Input -> Action Dispatch -> Scene State Mutation -> Event Broadcast).
   - UI overlay state synchronizers.
3. **Accessibility Testing:**
   - Automated axe-core/Playwright tests verifying DOM overlay ARIA compliance, landmark presence, and keyboard focus trap prevention.
4. **Performance Regression Smoke Tests:**
   - Headless E2E load tests validating memory usage stability and zero WebGL context leaks during entity lifecycle creation and destruction.

---

## Architectural Boundaries & Rules

| Component Layer | Allowed Dependencies | Prohibited Practices |
| :--- | :--- | :--- |
| **Rendering Engine** | Three.js, WebGL, Shader modules | Direct mutation of Cat AI states; direct handling of DOM events |
| **Scene & World Logic** | Core math utilities, Vector classes | Direct Three.js renderer calls; direct DOM/CSS manipulation |
| **Cat Behavior Engine** | World State interfaces, PRNG utility | Direct rendering code; DOM manipulation; direct canvas raycasting |
| **Input Handling** | Pointer/Keyboard browser APIs, Event Bus | Direct business logic implementation; raw scene graph modifications |
| **2D UI Overlay** | Standard HTML5, CSS, ARIA specs | Direct Three.js visual creation; bypass of domain event bus |

---

## Development Workflow & Quality Enforcement

1. **Strict Linting & Formatting:** ESLint with strict TypeScript rules and Prettier MUST be enforced in pre-commit hooks and CI pipelines.
2. **No Fallback / Silent Error Suppression:** Swallowing exceptions or failing silently in simulation ticks is prohibited. All errors must log structured context and fail gracefully with user-facing diagnostic feedback.
3. **Pull Request Quality Gates:**
   - All unit & integration tests must pass.
   - No performance regression beyond established frame/budget benchmarks.
   - Accessibility check must yield 0 critical/major violations.

---

## Summary of Non-Negotiables

> 1. **Keep 3D Rendering out of Cat AI & Domain Logic.**
> 2. **Keep DOM / UI out of 3D Render Loops.**
> 3. **Guarantee 100% Keyboard & Screen-Reader accessibility for non-3D controls.**
> 4. **Run game state logic on a deterministic fixed timestep.**
> 5. **Maintain zero bloat: No extra dependencies without explicit justification.**
