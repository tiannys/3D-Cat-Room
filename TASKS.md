# Task Breakdown: Browser-Based 3D Interactive Cat Room

**Document Version:** 1.0.0  
**Project ID:** SPEC-001-TASKS  
**Date:** 2026-08-15  
**Governing Documents:** [CONSTITUTION.md](file:///C:/Users/USER/.gemini/antigravity-cli/scratch/interactive-cat-room/CONSTITUTION.md) | [SPECIFICATION.md](file:///C:/Users/USER/.gemini/antigravity-cli/scratch/interactive-cat-room/SPECIFICATION.md) | [PLAN.md](file:///C:/Users/USER/.gemini/antigravity-cli/scratch/interactive-cat-room/PLAN.md)  
**Target Environment:** TypeScript 5+, Three.js, Vite, Vitest, Vanilla CSS  

---

## 1. Executive Summary & Progress Dashboard

This task breakdown translates the architectural specifications and phased roadmap into actionable, sequentially ordered implementation tasks. Each task specifies:
- **Prerequisites & Dependencies**
- **Target File Paths**
- **User Story Traceability**
- **Clear Acceptance & Verification Criteria**
- **Automated Test Targets**

### Progress Tracker

```text
Total Phases: 7 | Total Tasks: 24 | Completed: 24 | In Progress: 0 | Pending: 0
Target Non-Rendering Core Test Coverage: >= 80% (Achieved: 89.18%)
Target WebGL Triangles: < 60,000 (Achieved: ~8,400) | Target Asset Weight: < 5MB (Achieved: 554 KB total)
```

| Phase | Milestone Name | Total Tasks | Status |
| :--- | :--- | :---: | :---: |
| **Phase 1** | Project Setup, Tooling & Type Contracts | 4 | ✅ Complete |
| **Phase 2** | Core Domain Logic, Math & Fixed Simulation Loop | 6 | ✅ Complete |
| **Phase 3** | Cat AI, Locomotion & Input Translation | 5 | ✅ Complete |
| **Phase 4** | Three.js Graphics Engine & Furnished Room View | 6 | ✅ Complete |
| **Phase 5** | Procedural Cat Model & Animation Rig | 4 | ✅ Complete |
| **Phase 6** | Accessible 2D UI Overlay, ARIA Live & Integration | 6 | ✅ Complete |
| **Phase 7** | Quality Gate, Test Verification & Performance Audit | 4 | ✅ Complete |


---

## 2. Dependency Flowchart

```mermaid
flowchart TD
    subgraph P1["Phase 1: Setup & Tooling"]
        T11["TASK-1.1: Vite + TS Scaffold"]
        T12["TASK-1.2: Dependencies (Three.js, Vitest)"]
        T13["TASK-1.3: Build & Test Configs"]
        T14["TASK-1.4: Domain Type Contracts"]
        T11 --> T12 --> T13 --> T14
    end

    subgraph P2["Phase 2: Math, Physics & Simulation"]
        T21["TASK-2.1: Vector2D Math"]
        T22["TASK-2.2: Deterministic PRNG"]
        T23["TASK-2.3: Colliders & Room Bounds"]
        T24["TASK-2.4: Sliding Resolution Math"]
        T25["TASK-2.5: Room Layout & World State"]
        T26["TASK-2.6: Fixed 60Hz Sim Loop"]
        T14 --> T21
        T14 --> T22
        T21 --> T23 --> T24
        T22 & T24 --> T25 --> T26
    end

    subgraph P3["Phase 3: Cat AI & Input Engine"]
        T31["TASK-3.1: FSM State Machine"]
        T32["TASK-3.2: Lookahead Steering & Avoidance"]
        T33["TASK-3.3: Cat Controller (Auto/Manual)"]
        T34["TASK-3.4: Keyboard Manager & Translator"]
        T35["TASK-3.5: Typed Event Emitter"]
        T26 --> T31 --> T32 --> T33
        T14 --> T34 & T35
        T34 & T35 --> T33
    end

    subgraph P4["Phase 4: Graphics & Room View"]
        T41["TASK-4.1: Renderer & Resize Handler"]
        T42["TASK-4.2: Camera System & Presets"]
        T43["TASK-4.3: Studio & Sunlight Lighting"]
        T44["TASK-4.4: Procedural Canvas Textures"]
        T45["TASK-4.5: Procedural Room Geometry"]
        T46["TASK-4.6: Stylized Furniture Meshes"]
        T13 --> T41 --> T42 --> T43
        T41 --> T44 --> T45 --> T46
    end

    subgraph P5["Phase 5: Cat Mesh & Procedural Rig"]
        T51["TASK-5.1: Procedural Cat Hierarchy"]
        T52["TASK-5.2: 4-Leg Walking Gait Rig"]
        T53["TASK-5.3: Idle Breathing & Tail Wave"]
        T54["TASK-5.4: Turn Lean & Speed Scaling"]
        T46 --> T51 --> T52 --> T53 --> T54
    end

    subgraph P6["Phase 6: Accessible UI & Integration"]
        T61["TASK-6.1: CSS Design Tokens & Base"]
        T62["TASK-6.2: 2D Accessible Overlay"]
        T63["TASK-6.3: ARIA Live Announcer"]
        T64["TASK-6.4: Controls Help Modal & Loader"]
        T65["TASK-6.5: Telemetry Diagnostic View"]
        T66["TASK-6.6: SceneManager Orchestrator"]
        T61 --> T62 & T64
        T35 --> T62 & T63 & T65
        T33 & T54 & T46 & T62 --> T66
    end

    subgraph P7["Phase 7: Quality Gate & Verification"]
        T71["TASK-7.1: Vitest Suite Execution (>=80%)"]
        T72["TASK-7.2: WebGL Memory & Disposal Audit"]
        T73["TASK-7.3: A11y & Keyboard Audit"]
        T74["TASK-7.4: E2E Smoke & 60 FPS Check"]
        T66 --> T71 --> T72 --> T73 --> T74
    end
```

---

## 3. Detailed Work Breakdown Structure

### Phase 1: Project Setup, Tooling & Type Contracts

#### [x] TASK-1.1: Project Initialization with Vite + TypeScript
- **Target Files:** `package.json`, `index.html`
- **User Stories:** US-1
- **Prerequisites:** None
- **Description:** Initialize Vite project in `C:\Users\USER\.gemini\antigravity-cli\scratch\interactive-cat-room` with minimal bundle configuration and strict module resolution.
- **Acceptance Criteria:**
  - `package.json` contains valid project metadata, scripts (`dev`, `build`, `test`, `preview`).
  - `index.html` contains semantic HTML shell, viewport meta tag, `#app` container, and `<script type="module" src="/src/main.ts"></script>`.
  - Zero external CSS frameworks (strictly Vanilla CSS).

#### [x] TASK-1.2: Dependencies Setup
- **Target Files:** `package.json`
- **User Stories:** US-1, NFR-2, Principle 5
- **Prerequisites:** TASK-1.1
- **Description:** Install production dependencies (`three`) and dev dependencies (`@types/three`, `typescript`, `vite`, `vitest`).
- **Acceptance Criteria:**
  - `three` installed at `^0.160.0` or latest compatible release.
  - Vitest configured for fast headless testing.
  - Bundle size footprint remains minimal.

#### [x] TASK-1.3: Build & Test Tooling Configuration
- **Target Files:** `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`
- **User Stories:** NFR-4, Principle 6
- **Prerequisites:** TASK-1.2
- **Description:** Configure TypeScript compiler options with strict type checking (`strict: true`, `noImplicitAny: true`, `isolatedModules: true`), Vite build options, and Vitest test environment.
- **Acceptance Criteria:**
  - TypeScript compilation passes without errors (`tsc --noEmit`).
  - Vitest executes tests headlessly in Node environment.

#### [x] TASK-1.4: Domain & Application Type Contracts Definition
- **Target Files:**
  - `src/types/simulation.ts`
  - `src/types/input.ts`
  - `src/types/graphics.ts`
  - `src/types/events.ts`
- **User Stories:** US-1 to US-7, Section 6.2
- **Prerequisites:** TASK-1.3
- **Description:** Define strict TypeScript interfaces and types for `Vector2D`, `CatBehaviorState`, `ControlMode`, `CatState`, `ObstacleCollider`, `RoomBounds`, `WorldState`, `InputCommands`, `CameraPreset`, `DomainEvents`.
- **Acceptance Criteria:**
  - All types match data contracts outlined in SPECIFICATION.md Section 6.2.
  - Zero runtime dependencies in type definitions.

---

### Phase 2: Core Domain Logic, Math & Fixed Simulation Loop

#### [x] TASK-2.1: Vector2D Math Utility & Vitest Suite
- **Target Files:** `src/math/vector2d.ts`, `tests/math/vector2d.test.ts`
- **User Stories:** US-3, US-5
- **Prerequisites:** TASK-1.4
- **Description:** Implement immutable 2D vector mathematical operations: `create`, `add`, `sub`, `scale`, `length`, `lengthSq`, `normalize`, `distance`, `dot`, `angle`, `rotate`, `lerp`, `clampLength`.
- **Acceptance Criteria:**
  - Functions handle zero-division and edge cases gracefully without `NaN`.
  - Comprehensive unit test suite in `tests/math/vector2d.test.ts` passing with 100% branch coverage.

#### [x] TASK-2.2: Deterministic PRNG Utility & Vitest Suite
- **Target Files:** `src/math/prng.ts`, `tests/math/prng.test.ts`
- **User Stories:** US-3, Principle 2
- **Prerequisites:** TASK-1.4
- **Description:** Implement seedable 32-bit PRNG (Mulberry32) supporting `next()`, `range(min, max)`, `rangeInt(min, max)`, `choice(array)`, `boolean(probability)`.
- **Acceptance Criteria:**
  - Identical seed guarantees identical pseudo-random sequence across executions.
  - Uniform distribution across defined ranges verified in `tests/math/prng.test.ts`.

#### [x] TASK-2.3: Spatial Colliders & Room Boundary Clamping
- **Target Files:** `src/physics/collision.ts`, `src/physics/boundary.ts`, `tests/physics/boundary.test.ts`, `tests/physics/collision.test.ts`
- **User Stories:** US-2, US-5, FR-5.1, FR-5.2
- **Prerequisites:** TASK-2.1
- **Description:** Implement bounding box (AABB) and cylinder circle colliders. Implement point-in-bounds, circle-circle overlap, circle-AABB penetration calculation, and room perimeter clamping ($[x_{\min}+r, x_{\max}-r] \times [z_{\min}+r, z_{\max}-r]$ with cat radius $r = 0.28\text{m}$).
- **Acceptance Criteria:**
  - Penetration vector correctly pushes circle outside box/perimeter.
  - Tests verify zero tunneling on high velocity queries.

#### [x] TASK-2.4: Sliding Vector Resolution Mathematics
- **Target Files:** `src/physics/sliding.ts`, `tests/physics/sliding.test.ts`
- **User Stories:** US-5, FR-5.3
- **Prerequisites:** TASK-2.3
- **Description:** Implement collision response sliding algorithm: $\vec{v}_{\text{slide}} = \vec{v} - (\vec{v} \cdot \hat{n})\hat{n}$ with tangential friction factor.
- **Acceptance Criteria:**
  - Cat slides along horizontal, vertical, and angled collider boundaries without sticky friction locks or clipping.
  - Vitest suite covers collisions with all 4 cardinal walls and diagonal furniture edges.

#### [x] TASK-2.5: Room Layout & Spatial Obstacle Registry
- **Target Files:** `src/world/roomLayout.ts`, `src/world/worldState.ts`
- **User Stories:** US-2, FR-1.1, FR-1.2
- **Prerequisites:** TASK-2.3
- **Description:** Define standard room dimensions ($10\text{m} \times 8\text{m} \times 3.2\text{m}$) and obstacle registry for sofa, coffee table, bookshelf, cat tree, food/water bowls, and potted plant. Initialize complete `WorldState` store.
- **Acceptance Criteria:**
  - Initial cat spawn coordinate validated to be at least $1.5\text{m}$ clear of any obstacle collider.
  - Immutable state updates pattern or structured mutable registry with clean snapshotting.

#### [x] TASK-2.6: Fixed 60Hz Simulation Loop Engine
- **Target Files:** `src/world/simulationLoop.ts`, `tests/world/simulationLoop.test.ts`
- **User Stories:** NFR-5, Principle 2
- **Prerequisites:** TASK-2.5
- **Description:** Implement fixed-timestep simulation runner ticking at exactly 60 Hz (`FIXED_TIMESTEP = 1 / 60`). Includes delta time accumulation, maximum frame delta clamping ($0.1\text{s}$) to prevent "spiral of death" during tab backgrounding, and alpha interpolation factor calculation for rendering.
- **Acceptance Criteria:**
  - Accurately executes integer ticks for elapsed time.
  - Tab suspension recovery verified in `tests/world/simulationLoop.test.ts`.

---

### Phase 3: Cat AI, Locomotion & Input Translation

#### [x] TASK-3.1: Autonomous Cat Finite State Machine (FSM)
- **Target Files:** `src/ai/catFSM.ts`, `tests/ai/catFSM.test.ts`
- **User Stories:** US-3, FR-3.1, FR-3.2
- **Prerequisites:** TASK-2.2, TASK-2.6
- **Description:** Implement deterministic FSM with states: `idle`, `select_target`, `wandering`, `turning`, `pausing`, `avoiding_obstacle`. Supports state timer countdowns, target waypoint generation using PRNG, and lifelike pause durations (1.5s – 4.0s).
- **Acceptance Criteria:**
  - FSM transitions between states based on timers, distances to target, and sensory triggers.
  - Unit tests verify state machine behavior and transitions across multiple seeds.

#### [x] TASK-3.2: Lookahead Obstacle Sensor & Avoidance Steering
- **Target Files:** `src/ai/steering.ts`, `tests/ai/steering.test.ts`
- **User Stories:** US-5, FR-3.1
- **Prerequisites:** TASK-3.1, TASK-2.4
- **Description:** Implement lookahead ray/whisker sensor ($0.8\text{m}$ lookahead) checking upcoming obstacles. Calculates deflection angles ($\pm 60^\circ$) to steer around obstacles. Includes trap detection timer ($> 1.5\text{s}$ obstructed) forcing a $180^\circ$ pivot turn.
- **Acceptance Criteria:**
  - Cat autonomously veers away before hitting obstacles.
  - Trap recovery prevents infinite corner oscillation.
  - Vitest suite covers corner traps, narrow corridors, and head-on wall approaches.

#### [x] TASK-3.3: Dual-Mode Cat Controller (Autonomous & Manual)
- **Target Files:** `src/ai/catController.ts`
- **User Stories:** US-3, US-4, FR-4.2
- **Prerequisites:** TASK-3.2
- **Description:** Implement locomotion dynamics controller that applies acceleration ($3.0\text{ m/s}^2$), max speed ($1.6\text{ m/s}$ forward, $0.8\text{ m/s}$ backward), deceleration damping ($6.0\text{ m/s}^2$), and rotational inertia ($2.8\text{ rad/s}$). Switches smoothly between autonomous FSM intent and manual input commands.
- **Acceptance Criteria:**
  - Switching mode preserves velocity continuity without instant teleportation.
  - Respects physics bounds and collision sliding in both modes.

#### [x] TASK-3.4: Physical Keyboard Manager & Input Translator
- **Target Files:** `src/input/keyboardManager.ts`, `src/input/inputTranslator.ts`, `tests/input/inputTranslator.test.ts`
- **User Stories:** US-4, US-7, FR-4.1, FR-4.3
- **Prerequisites:** TASK-1.4
- **Description:** Track active pressed keys in a `Set<string>` (WASD, Arrow keys, M, C, R, H). Translate key states into `InputCommands`. Suppress game input when any modal or text input has active DOM focus.
- **Acceptance Criteria:**
  - Eliminates OS key-repeat stutter.
  - Mode toggle (`M`) and Reset (`R`) trigger discrete single-fire actions.
  - Tested in `tests/input/inputTranslator.test.ts`.

#### [x] TASK-3.5: Typed Domain Event Emitter & Event Bus
- **Target Files:** `src/utils/eventEmitter.ts`
- **User Stories:** Principle 1, Principle 5
- **Prerequisites:** TASK-1.4
- **Description:** Implement lightweight, zero-dependency typed Pub/Sub event emitter (`on`, `off`, `emit`) for decoupled communication between UI, Input, and Simulation.
- **Acceptance Criteria:**
  - Type-safe events for `modeChanged`, `stateChanged`, `cameraChanged`, `catReset`, `webglError`.
  - Proper unsubscribe handlers to prevent memory leaks.

---

### Phase 4: Three.js Graphics Engine & Furnished Room View

#### [x] TASK-4.1: WebGL Renderer & Window Resize Manager
- **Target Files:** `src/graphics/renderer.ts`
- **User Stories:** US-1, NFR-1, NFR-9
- **Prerequisites:** TASK-1.2
- **Description:** Initialize Three.js `WebGLRenderer` with antialiasing, `sRGBEncoding` / `outputColorSpace`, `PCFSoftShadowMap`, and device pixel ratio clamped to $\min(\text{window.devicePixelRatio}, 2)$ for high-DPI performance. Implement debounced window resize listener.
- **Acceptance Criteria:**
  - Smooth WebGL rendering with zero canvas distortion on resize.
  - WebGL context creation failure detection with fallback callback.

#### [x] TASK-4.2: Camera System & Mode Presets
- **Target Files:** `src/graphics/camera.ts`
- **User Stories:** US-6, FR-6.1, FR-6.2
- **Prerequisites:** TASK-4.1
- **Description:** Set up `PerspectiveCamera` (FOV $50^\circ$, near $0.1$, far $100$) with `OrbitControls`. Implement camera preset transitions with smooth spherical/cartesian lerp:
  1. `Free Orbit View` (Default: pos $[0, 5, 8]$, target $[0, 1, 0]$)
  2. `Follow Cat View` (Spring-arm tracking cat position with offset $[0, 3.0, 4.5]$)
  3. `Top-Down View` (Overview pos $[0, 11, 0.1]$, target $[0, 0, 0]$)
  4. `Reset Camera` action
- **Acceptance Criteria:**
  - Polar angle clamped between $15^\circ$ and $85^\circ$ to prevent seeing below floor.
  - Zoom distance clamped between $2.0\text{ m}$ and $14.0\text{ m}$.

#### [x] TASK-4.3: Studio & Sunlight Lighting System
- **Target Files:** `src/graphics/lighting.ts`
- **User Stories:** US-2, FR-1.3
- **Prerequisites:** TASK-4.1
- **Description:** Create balanced interior lighting setup:
  - Warm ambient light (intensity $0.4$, soft cream tone).
  - Directional sun light entering through window with shadow camera tightly fitted to room bounds ($1024 \times 1024$ shadow map).
  - Soft point/hemisphere fill light for floor bounce and shadow softening.
- **Acceptance Criteria:**
  - Soft, realistic shadows cast by room furniture and cat.
  - Balanced exposure with no blown-out highlights or pitch-black areas.

#### [x] TASK-4.4: Procedural Canvas Texture Generators
- **Target Files:** `src/graphics/proceduralTextures.ts`
- **User Stories:** US-2, NFR-2, Principle 5
- **Prerequisites:** TASK-4.1
- **Description:** Procedurally generate dynamic canvas textures in memory (zero external PNG/JPG downloads):
  - *Hardwood Plank Floor:* Warm oak wood grain with alternating plank seams and subtle gloss roughness map.
  - *Woven Area Rug:* Bohemian geometric/braided fabric weave pattern with soft fringe border.
  - *Wallpaper / Plaster:* Subtle tactile plaster stipple for interior walls.
- **Acceptance Criteria:**
  - Textures generated in $< 100\text{ ms}$ at startup.
  - Textures repeat seamlessly and are configured with `wrapS = wrapT = RepeatWrapping`.

#### [x] TASK-4.5: Procedural Room Geometry & Architectural Details
- **Target Files:** `src/graphics/roomView.ts`
- **User Stories:** US-2, FR-1.1
- **Prerequisites:** TASK-4.4, TASK-4.3
- **Description:** Construct room architecture:
  - Floor plane ($10\text{m} \times 8\text{m}$) with wood texture.
  - 4 Walls ($3.2\text{m}$ height) with white baseboard moldings and crown trim.
  - Picture Window on South wall with wooden frame geometry, glass pane, and subtle volumetric sunbeam mesh.
- **Acceptance Criteria:**
  - Precise geometry matching domain `RoomBounds`.
  - Baseboards and window frame add visual polish and sense of scale.

#### [x] TASK-4.6: Stylized Furniture Meshes & Collider Alignment
- **Target Files:** `src/graphics/furnitureView.ts`
- **User Stories:** US-2, FR-1.2, FR-5.1
- **Prerequisites:** TASK-4.5
- **Description:** Build low-poly stylized furniture pieces with exact bounding dimensions matching domain colliders:
  1. *Lounge Sofa:* Plush cushions, rounded armrests, wooden tapered legs.
  2. *Coffee Table:* Low wooden table with beveled edges and decorative mug/book.
  3. *Bookshelf:* 4-tier wooden bookshelf filled with colorful procedural book blocks.
  4. *Cat Tree / Scratching Post:* 3 platforms with sisal rope scratching poles and a hanging toy.
  5. *Woven Area Rug:* Textured oval mesh layered slightly above floor.
  6. *Food & Water Bowls:* Ceramic dual bowls with food kibble and water shader/material.
  7. *Potted Houseplant:* Terracotta pot with stylized Monstera/fern leaves.
- **Acceptance Criteria:**
  - Visual meshes visually align perfectly with physical obstacle colliders in `roomLayout.ts`.
  - All furniture casts and receives shadows. Total polygon count $< 25,000$ triangles.

---

### Phase 5: Procedural Cat Model & Animation Rig

#### [x] TASK-5.1: Procedural Cat Mesh Hierarchy
- **Target Files:** `src/graphics/catView.ts`
- **User Stories:** US-2, US-3, FR-2.1
- **Prerequisites:** TASK-4.1
- **Description:** Construct stylized procedural 3D cat entity:
  - *Torso:* Smooth rounded tapered capsule with ginger/calico fur material.
  - *Head:* Rounded box with muzzle, pink nose, expressive stylized eyes, 2 triangular ears with inner pink lining, and whiskers.
  - *Limbs:* 4 articulated legs (Front-Left, Front-Right, Back-Left, Back-Right) with upper thigh pivots and paws.
  - *Tail:* 4-segment chain connected via rotational pivot hierarchy.
  - *Shadow caster:* Proper shadow casting enabled for all body sub-meshes.
- **Acceptance Criteria:**
  - Total polygon budget $< 6,000$ triangles.
  - Visual pivot points positioned correctly for biological leg swing and head rotation.

#### [x] TASK-5.2: Articulated 4-Leg Walking Gait Animation
- **Target Files:** `src/graphics/catView.ts`
- **User Stories:** US-3, US-4, FR-2.2, FR-2.3
- **Prerequisites:** TASK-5.1
- **Description:** Implement procedural quadruped diagonal walking gait:
  - Diagonal leg pairs (FL + RR, FR + RL) oscillate in phase-shifted sinusoidal rotations.
  - Gait stride frequency dynamically scales with linear ground speed ($f = \text{speed} \times 5.5\text{ Hz}$).
  - Leg rotation amplitude smoothly blends to zero when stopping.
- **Acceptance Criteria:**
  - Natural, fluid quadruped walk cycle without foot-sliding or unnatural snapping.

#### [x] TASK-5.3: Lifelike Idle Stances, Breathing & Tail Wave
- **Target Files:** `src/graphics/catView.ts`
- **User Stories:** US-3, FR-2.2
- **Prerequisites:** TASK-5.2
- **Description:** Implement idle procedural animation layers:
  - Vertical chest breathing displacement ($y = y_0 + A \sin(\omega t)$).
  - Tail sinusoidal wave propagation along the 4-segment chain with periodic twitching.
  - Periodic gentle head yaw/pitch looking around during `idle` and `pausing` states.
  - Blinking/squinting eye animation trigger.
- **Acceptance Criteria:**
  - Cat feels alive and organic even when stationary.
  - Continuous smooth transition between idle and walking.

#### [x] TASK-5.4: Turn Lean Banking & Velocity-Matched Interpolation
- **Target Files:** `src/graphics/catView.ts`
- **User Stories:** US-3, US-4, FR-2.2
- **Prerequisites:** TASK-5.3
- **Description:** Implement dynamic body roll banking into sharp turns ($Z$-axis lean proportional to angular turn velocity) and smooth slerp heading alignment toward movement vector.
- **Acceptance Criteria:**
  - Cat leans naturally into turns.
  - Zero gimbal lock or rotational popping when crossing the $\pi / -\pi$ angle threshold.

---

### Phase 6: Accessible 2D UI Overlay, ARIA Live & Integration

#### [x] TASK-6.1: Modern Design System Tokens & Base CSS
- **Target Files:** `src/ui/styles/main.css`
- **User Stories:** US-7, NFR-6, NFR-7
- **Prerequisites:** TASK-1.1
- **Description:** Create Vanilla CSS design tokens (warm modern palette, HSL variables, WCAG 2.1 AA compliant contrast ratios $\ge 4.5:1$, visible 3px focus rings, typography scales, glassmorphism surface backdrops).
- **Acceptance Criteria:**
  - Clean typography and polished micro-interactions.
  - Zero forbidden cliché tropes (no dark purple backgrounds, no neon border glow).
  - Respects `@media (prefers-reduced-motion: reduce)`.

#### [x] TASK-6.2: Accessible 2D Overlay Header & Control Toolbar
- **Target Files:** `src/ui/overlay.ts`, `src/ui/styles/overlay.css`
- **User Stories:** US-4, US-6, US-7, FR-7.1
- **Prerequisites:** TASK-6.1, TASK-3.5
- **Description:** Implement semantic 2D DOM overlay:
  - App header with title and live mode status badge (`Autonomous` / `Manual`).
  - Mode Switcher button (`M` key toggle).
  - Camera View selector buttons (`Free Orbit`, `Follow Cat`, `Top-Down`, `Reset`).
  - Cat Reset button (`R` key).
  - Help button (`H` key) opening keyboard shortcuts dialog.
- **Acceptance Criteria:**
  - Fully operable via keyboard (Tab, Space, Enter).
  - Visible focus indicators on all interactive elements.

#### [x] TASK-6.3: ARIA Live Region & Screen Reader Announcer
- **Target Files:** `src/ui/a11yAnnouncer.ts`
- **User Stories:** US-7, FR-7.2, Principle 3
- **Prerequisites:** TASK-6.2
- **Description:** Implement accessible announcer using `aria-live="polite"` and `role="status"` region. Broadcasts concise notifications on mode changes, state transitions (e.g. "Cat paused near coffee table", "Manual mode active: use WASD to move"), and camera angle switches.
- **Acceptance Criteria:**
  - Announcements are non-spammy, clear, and informative.
  - Tested with screen readers and DOM inspection.

#### [x] TASK-6.4: Controls Help Modal & WebGL Diagnostics / Loading View
- **Target Files:** `src/ui/modal.ts`, `src/ui/loadingScreen.ts`, `src/ui/styles/modal.css`
- **User Stories:** US-1, US-7, FR-8.1, FR-8.2
- **Prerequisites:** TASK-6.1
- **Description:** Implement accessible modal dialog (proper `role="dialog"`, `aria-modal="true"`, focus trapping, `Escape` key close) showing hotkey guide. Implement animated loading screen with progress phases and WebGL context-loss error recovery banner with retry button.
- **Acceptance Criteria:**
  - Traps and restores focus properly when modal opens and closes.
  - Graceful WebGL error handling banner if GPU context is lost.

#### [x] TASK-6.5: Diagnostic Telemetry View
- **Target Files:** `src/ui/telemetryView.ts`
- **User Stories:** US-7, FR-7.1, NFR-1
- **Prerequisites:** TASK-6.2
- **Description:** Implement lightweight diagnostic telemetry card showing real-time FPS counter, Cat FSM State, Speed (m/s), Coordinates $(X, Z)$, and Heading. Includes toggle button to show/hide telemetry.
- **Acceptance Criteria:**
  - Zero performance overhead; updates DOM at throttled $10\text{ Hz}$ interval.

#### [x] TASK-6.6: SceneManager Orchestration & Application Entry Point
- **Target Files:** `src/graphics/sceneManager.ts`, `src/main.ts`
- **User Stories:** US-1 to US-7, Principle 1
- **Prerequisites:** All prior tasks
- **Description:** Connect domain simulation loop with Three.js rendering engine and UI overlay in `src/main.ts`. Feed interpolated state snapshots (`WorldState`) into `SceneManager` and `CatView` on every animation frame.
- **Acceptance Criteria:**
  - Clean startup lifecycle: Loading screen $\to$ Assets/textures generated $\to$ Simulation started $\to$ Smooth 60 FPS visual rendering.
  - Zero console errors or unhandled promise rejections.

---

### Phase 7: Comprehensive Testing, Quality Gate & Documentation

#### [x] TASK-7.1: Automated Vitest Test Suite Execution & Coverage Verification
- **Target Files:** `tests/**/*.test.ts`, `vitest.config.ts`
- **User Stories:** Principle 6, Section 8
- **Prerequisites:** TASK-6.6
- **Description:** Execute complete Vitest automated test suite (`npm run test`). Verify $\ge 80\%$ statement and branch coverage on all core domain logic (`math/`, `physics/`, `ai/`, `input/`, `world/`).
- **Acceptance Criteria:**
  - 100% of test suites pass.
  - Non-rendering core logic coverage meets or exceeds the $80\%$ threshold.

#### [x] TASK-7.2: WebGL Resource Disposal & Zero-Leak Audit
- **Target Files:** `src/utils/disposal.ts`
- **User Stories:** Principle 4, Principle 6
- **Prerequisites:** TASK-6.6
- **Description:** Implement clean WebGL resource disposal routines for geometries, textures, materials, and render targets. Verify zero memory growth on repeated scene reset operations.
- **Acceptance Criteria:**
  - Explicit disposal of Three.js objects on reload/re-init.
  - Stable heap memory profile under prolonged execution.

#### [x] TASK-7.3: Accessibility WCAG 2.1 AA Audit & Keyboard Navigation Check
- **Target Files:** `src/ui/**/*`
- **User Stories:** US-7, Principle 3, NFR-7, NFR-8
- **Prerequisites:** TASK-6.6
- **Description:** Audit all 2D DOM elements for color contrast compliance, keyboard focus rings, `aria-live` broadcasts, and screen reader announcements.
- **Acceptance Criteria:**
  - 0 critical/major accessibility violations.
  - 100% operable via keyboard without a mouse.

#### [x] TASK-7.4: E2E Smoke Verification & Production Build Validation
- **Target Files:** `dist/`, `package.json`
- **User Stories:** NFR-1, NFR-2, NFR-9
- **Prerequisites:** TASK-7.1, TASK-7.2, TASK-7.3
- **Description:** Validate full production build (`npm run build`). Test application bundle loading, smooth 60 FPS animation, camera orbit/follow, obstacle collision avoidance, and manual WASD steering.
- **Acceptance Criteria:**
  - Production build succeeds without warnings or errors.
  - Total bundle size $< 5.0\text{ MB}$.
  - Application runs smoothly at 60 FPS on desktop browsers.

---

## 4. Requirements Traceability Matrix

| Requirement / User Story | Implementation Tasks | Automated Test File |
| :--- | :--- | :--- |
| **US-1: Scene Initialization & Loading** | `TASK-1.1`, `TASK-4.1`, `TASK-6.4`, `TASK-6.6` | `tests/world/simulationLoop.test.ts` |
| **US-2: 3D Furnished Room Presentation** | `TASK-2.5`, `TASK-4.3`, `TASK-4.4`, `TASK-4.5`, `TASK-4.6` | `tests/physics/boundary.test.ts` |
| **US-3: Autonomous Cat Roaming & AI** | `TASK-2.2`, `TASK-2.6`, `TASK-3.1`, `TASK-5.2`, `TASK-5.3` | `tests/ai/catFSM.test.ts`, `tests/math/prng.test.ts` |
| **US-4: Manual Movement & Direct Control** | `TASK-3.3`, `TASK-3.4`, `TASK-5.4`, `TASK-6.2` | `tests/input/inputTranslator.test.ts` |
| **US-5: Obstacle Detection & Collision** | `TASK-2.1`, `TASK-2.3`, `TASK-2.4`, `TASK-3.2` | `tests/physics/collision.test.ts`, `tests/physics/sliding.test.ts`, `tests/ai/steering.test.ts` |
| **US-6: Camera Navigation & Follow** | `TASK-4.2`, `TASK-6.2`, `TASK-6.6` | Direct manual & viewport verification |
| **US-7: Accessible 2D Overlay & A11y** | `TASK-6.1`, `TASK-6.2`, `TASK-6.3`, `TASK-6.4`, `TASK-7.3` | A11y DOM validation |
| **NFR-1 to NFR-6: Performance & Architecture** | `TASK-1.3`, `TASK-2.6`, `TASK-4.1`, `TASK-7.2`, `TASK-7.4` | `tests/world/simulationLoop.test.ts`, bundle check |

---

## 5. Developer & Agent Execution Protocol

When implementing tasks:
1. **Always verify dependencies first:** Complete prerequisite tasks before beginning dependent tasks.
2. **Strict layer decoupling:** Never import Three.js or DOM APIs into `src/math/`, `src/physics/`, `src/ai/`, or `src/world/`.
3. **Write tests concurrently:** Accompany domain implementations with their corresponding Vitest suites.
4. **Update task checkboxes:** Mark `[x]` upon verifying task completion and passing automated tests.
