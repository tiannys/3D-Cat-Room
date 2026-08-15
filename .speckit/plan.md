# Implementation Plan: Browser-Based 3D Interactive Cat Room

**Document Version:** 1.0.0  
**Project ID:** SPEC-001-PLAN  
**Governing Documents:** [CONSTITUTION.md](file:///C:/Users/USER/.gemini/antigravity-cli/scratch/interactive-cat-room/CONSTITUTION.md) | [SPECIFICATION.md](file:///C:/Users/USER/.gemini/antigravity-cli/scratch/interactive-cat-room/SPECIFICATION.md)  
**Target Stack:** TypeScript 5+, Three.js (r128+ / latest), Vite, Vitest, Vanilla CSS (CSS Tokens)

---

## 1. Architectural Blueprint & Layer Separation

To comply with the project Constitution (Principle 1 & Principle 5), the system is divided into five strictly decoupled layers with unidirectional data flow:

```
+-------------------------------------------------------------------------+
|                       Layer 1: 2D DOM UI Overlay                        |
|   (Accessibility / ARIA Live / Mode Buttons / Help Modal / Telemetry)   |
+------------------------------------+------------------------------------+
                                     | Dispatches User Actions / Receives State
                                     v
+-------------------------------------------------------------------------+
|                    Layer 2: Input & Command Subsystem                   |
|       (Keyboard Manager / Pointer Raycasting / Action Mapping)          |
+------------------------------------+------------------------------------+
                                     | Maps Raw Input to Domain Commands
                                     v
+-------------------------------------------------------------------------+
|                Layer 3: Scene, World & Simulation State                 |
|   (Fixed 60Hz Loop / Spatial Registry / 2D-3D Colliders / Sliding Math) |
+------------------+----------------------------------+-------------------+
                   | World State                      | State Snapshot
                   v                                  v
+----------------------------------+ +------------------------------------+
| Layer 4: Cat AI & Locomotion     | | Layer 5: Three.js Graphics Engine  |
| (FSM / PRNG / Obstacle Avoidance)| | (Procedural Meshes / Shaders / Rig)|
+----------------------------------+ +------------------------------------+
```

### Module Responsibilities & Boundary Guarantees
1. **Domain Logic (`src/math/`, `src/physics/`, `src/ai/`, `src/world/`):** Pure TypeScript. Zero WebGL or DOM dependencies. Runs entirely headlessly in Vitest.
2. **View Engine (`src/graphics/`):** Receives read-only domain state snapshots (`WorldState`) and renders visual meshes, shadows, lights, and procedural animations via Three.js.
3. **UI Overlay (`src/ui/`):** Native accessible HTML/CSS. Communicates with simulation via an EventEmitter/Command bus.

---

## 2. Directory & File Structure

```text
interactive-cat-room/
├── .speckit/
│   ├── constitution.md
│   ├── specification.md
│   └── plan.md
├── CONSTITUTION.md
├── SPECIFICATION.md
├── PLAN.md
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── index.html
├── src/
│   ├── main.ts                       # Application entry point & orchestration
│   ├── types/
│   │   ├── simulation.ts             # WorldState, CatState, RoomBounds, Vector2D
│   │   ├── input.ts                  # InputCommands, Keybindings, ActionEvents
│   │   ├── graphics.ts               # CameraPresets, RenderOptions, MeshHandles
│   │   └── events.ts                 # Domain Event types & Bus interface
│   ├── math/
│   │   ├── vector2d.ts               # 2D Vector math (add, sub, scale, norm, dot, dist)
│   │   ├── prng.ts                   # Seedable Mulberry32 PRNG for deterministic simulation
│   │   └── interpolator.ts           # State lerp/slerp utilities for render smoothing
│   ├── physics/
│   │   ├── collision.ts              # AABB & Circle colliders, swept collision detection
│   │   ├── sliding.ts                # Wall & obstacle tangent slide vector calculations
│   │   └── boundary.ts               # Room floor bounding box constraints
│   ├── ai/
│   │   ├── catFSM.ts                 # Finite State Machine (Idle, Wander, Turn, Pause, Avoid)
│   │   ├── steering.ts               # Lookahead obstacle sensor & avoidance steering
│   │   └── catController.ts          # Locomotion dynamics (speed, acceleration, heading)
│   ├── world/
│   │   ├── roomLayout.ts             # Default room dimensions & obstacle definitions
│   │   ├── worldState.ts             # World state manager & entity registry
│   │   └── simulationLoop.ts         # Fixed-timestep loop (60Hz) with accumulator
│   ├── input/
│   │   ├── keyboardManager.ts        # Physical key tracking & focus-aware suppression
│   │   └── inputTranslator.ts        # Keyboard/UI action to InputCommands translator
│   ├── graphics/
│   │   ├── renderer.ts               # WebGLRenderer, shadowMap, pixelRatio, resize
│   │   ├── camera.ts                 # PerspectiveCamera, OrbitControls, preset lerping
│   │   ├── lighting.ts               # Ambient, directional window sun, shadow frustum
│   │   ├── proceduralTextures.ts     # Canvas-generated procedural wood/tile/rug textures
│   │   ├── roomView.ts               # Floor, walls, windows, sunlight, baseboards
│   │   ├── furnitureView.ts          # Low-poly couch, coffee table, cat tree, bookshelf, bowls
│   │   ├── catView.ts                # Procedural cat mesh hierarchy & animation rig
│   │   └── sceneManager.ts           # Visual sync between WorldState and Three.js graph
│   ├── ui/
│   │   ├── styles/
│   │   │   ├── main.css              # Design tokens, typography, accessible layout
│   │   │   ├── overlay.css           # Header, telemetry, control toolbar styles
│   │   │   └── modal.css             # Accessible help modal & loading/error screens
│   │   ├── overlay.ts                # UI overlay manager (DOM creation & listeners)
│   │   ├── a11yAnnouncer.ts          # ARIA live region announcer for screen readers
│   │   ├── loadingScreen.ts          # Progress indicator & WebGL error banner
│   │   └── telemetryView.ts          # FPS & Cat status diagnostic telemetry
│   └── utils/
│       ├── eventEmitter.ts           # Typed lightweight pub-sub event emitter
│       └── disposal.ts               # Three.js geometry & material cleanup utility
└── tests/
    ├── math/
    │   ├── vector2d.test.ts          # Vector operations & edge cases
    │   └── prng.test.ts              # Determinism & statistical distribution
    ├── physics/
    │   ├── collision.test.ts         # AABB penetration, circle-box collisions
    │   ├── sliding.test.ts           # Wall sliding vectors on 90° and diagonal walls
    │   └── boundary.test.ts          # Room perimeter clamping
    ├── ai/
    │   ├── catFSM.test.ts            # Autonomous state transitions & timer decays
    │   └── steering.test.ts          # Obstacle avoidance deflection & corner escape
    ├── world/
    │   └── simulationLoop.test.ts    # Fixed 60Hz tick accumulator & determinism
    └── input/
        └── inputTranslator.test.ts   # Keyboard mapping and modal suppression
```

---

## 3. Detailed Component Specifications

### 3.1 Domain Math & Physics Engine
- **Vector2D Mathematics:** Immutable 2D vectors $(x, z)$ representing horizontal room coordinates.
- **Continuous & Discrete Collision:**
  - Room boundaries: Clamped box $[x_{\min} + r, x_{\max} - r] \times [z_{\min} + r, z_{\max} - r]$ with cat radius $r = 0.28\text{ m}$.
  - Static Furniture Colliders: 2D Box AABBs and Cylinder circles.
  - Slide Resolution: When velocity vector $\vec{v}$ hits normal $\hat{n}$, output $\vec{v}_{\text{slide}} = \vec{v} - (\vec{v} \cdot \hat{n})\hat{n}$.

### 3.2 Cat Entity & Procedural Rig
- **Geometry Composition (Stylized Procedural Primitives):**
  - *Torso:* Rounded tapered capsule/box with soft fur material.
  - *Head:* Rounded box with muzzle, nose, 2 triangular ears with inner pink lining, whiskers, and animated eyes.
  - *Legs:* 4 articulated legs (thigh + paw) attached at pivot points for rotational walking strides.
  - *Tail:* 4-segment chain with sinusoidal wave oscillation based on mood/movement.
- **Animation Rig & State Drivers:**
  - *Walk Cycle:* Quadruped diagonal gait (Front-Left + Rear-Right, Front-Right + Rear-Left) oscillating at frequency $f = \text{speed} \times 5.0\text{ Hz}$.
  - *Idle Stances:* Gentle vertical breathing sine wave $(y = y_0 + A\sin(\omega t))$, slow tail swish, periodic head yaw/pitch survey.
  - *Turn Lean:* Body rolls slightly into sharp turns ($Z$-axis banking).

### 3.3 Autonomous Behavior AI (Finite State Machine)
- **States:**
  1. `IDLE`: Stationary breathing/tail-twitch (duration: 1.5s – 4.0s).
  2. `SELECT_TARGET`: Selects random navigable waypoint in room with distance $\ge 2.0\text{ m}$ away from walls/obstacles.
  3. `WANDERING`: Moves toward target with lookahead sensor active.
  4. `AVOID_OBSTACLE`: Sensor detects obstacle $< 0.8\text{ m}$; calculates tangent deflection vector $\pm 60^\circ$ to steer clear.
  5. `PAUSE_AND_LOOK`: Halts near interest points (e.g. food bowl, window, rug) to look around.
- **Trap Recovery:** If stuck or obstructed for $> 1.5\text{ s}$, triggers 180° pivot + random deflection.

### 3.4 Manual Locomotion Subsystem
- **Controls:** WASD / Arrow keys.
- **Dynamics:**
  - Max forward speed: $1.6\text{ m/s}$, backward: $0.8\text{ m/s}$.
  - Acceleration: $3.5\text{ m/s}^2$, Deceleration damping: $6.0\text{ m/s}^2$.
  - Turn rate: $3.2\text{ rad/s}$ with angular inertia.

### 3.5 Procedural Room & Furniture Assets
- **Room Elements:**
  - Floor: $10\text{ m} \times 8\text{ m}$ floorboard pattern created via procedural canvas texture.
  - Walls: $3.2\text{ m}$ height with baseboard trims and soft warm interior tones.
  - Large Picture Window: Placed on South wall with sunlight beam and window frame geometry.
- **Furniture Meshes (Low-Poly Stylized):**
  - *Lounge Sofa:* Multi-cushion couch with armrests and wooden legs.
  - *Coffee Table:* Low wooden table with beveled top and legs.
  - *Bookshelf:* Multi-shelf wooden bookcase filled with colorful procedural book blocks.
  - *Cat Tree / Scratching Post:* 3-tiered scratching post with sisal rope poles and plush platforms.
  - *Area Rug:* Oval textured rug positioned in lounge area.
  - *Food & Water Bowls:* Dual metallic/ceramic dishes near room corner.
  - *Potted Plant:* Terracotta pot with stylized Monstera/fern leaves.

### 3.6 Camera Subsystem
- **Modes:**
  - `Free Orbit`: Standard OrbitControls with clamped polar angle ($15^\circ$ to $85^\circ$) and distance ($2.5\text{ m}$ to $14\text{ m}$).
  - `Follow Cat`: Smooth spring-arm tracking cat position with offset $(0, 3.2, 5.0)$ and look-at interpolation.
  - `Top-Down`: Strategic isometric overview of the entire room.
  - `Reset View`: Smooth lerp back to default perspective.

### 3.7 Accessible 2D UI Overlay
- Semantic HTML5 with WCAG 2.1 AA compliant contrast.
- Fully navigable via Tab, Enter, Space, and hotkeys (`M` = Toggle Mode, `C` = Cycle Camera, `R` = Reset Cat, `H` = Help).
- `aria-live="polite"` dynamic announcement region for state changes.
- WebGL feature detection and context-loss recovery handling with retry banner.

---

## 4. Phased Implementation Roadmap

```mermaid
gantt
    title 3D Interactive Cat Room Implementation Schedule
    dateFormat  YYYY-MM-DD
    section Phase 1: Setup & Tooling
    Project Init & Dependencies       :done, p1_1, 2026-08-15, 1d
    Types, Configs & Test Setup       :done, p1_2, after p1_1, 1d
    section Phase 2: Core Domain Logic
    Vector2D Math & PRNG              :active, p2_1, after p1_2, 1d
    Collision, Sliding & Bounds       :p2_2, after p2_1, 1d
    Fixed-Timestep Simulation Loop    :p2_3, after p2_2, 1d
    section Phase 3: Cat AI Engine
    FSM State Machine & Transitions   :p3_1, after p2_3, 1d
    Steering & Obstacle Avoidance     :p3_2, after p3_1, 1d
    Manual Locomotion & Input Map     :p3_3, after p3_2, 1d
    section Phase 4: Graphics & Room
    Renderer, Camera & Lighting       :p4_1, after p3_3, 1d
    Procedural Room & Furniture View  :p4_2, after p4_1, 1d
    section Phase 5: Cat Model & Rig
    Procedural Cat Mesh Construction  :p5_1, after p4_2, 1d
    Gait, Breathing & Tail Animation  :p5_2, after p5_1, 1d
    section Phase 6: UI & Polish
    Accessible 2D Overlay & A11y      :p6_1, after p5_2, 1d
    Full Integration, E2E & Tests     :p6_2, after p6_1, 1d
```

### Phase 1: Project Setup & Tooling Configuration
- Initialize Vite + TypeScript project.
- Install dependencies: `three`, `@types/three`, `vitest`.
- Configure `tsconfig.json` with strict type checking.
- Set up project directory structure according to Section 2.

### Phase 2: Core Domain Logic & Physics (Headless & Fully Tested)
- Implement `src/math/vector2d.ts` and `src/math/prng.ts`.
- Implement `src/physics/collision.ts`, `src/physics/sliding.ts`, `src/physics/boundary.ts`.
- Implement `src/world/roomLayout.ts` and `src/world/worldState.ts`.
- Implement `src/world/simulationLoop.ts`.
- Write comprehensive Vitest unit tests verifying all boundary clamping, swept collision checks, and sliding vectors.

### Phase 3: Cat AI & Locomotion Logic
- Implement `src/ai/catFSM.ts` with states: `idle`, `wandering`, `turning`, `pausing`, `avoiding_obstacle`.
- Implement `src/ai/steering.ts` with ray/cone obstacle detection and tangent deflection.
- Implement `src/ai/catController.ts` supporting both Autonomous and Manual modes.
- Implement `src/input/keyboardManager.ts` and `src/input/inputTranslator.ts`.
- Write unit tests for state transitions, seedable PRNG determinism, and keyboard command translations.

### Phase 4: Three.js Graphics, Lighting & Furnished Room
- Implement `src/graphics/renderer.ts` with shadow mapping, pixel ratio limits, and window resize listeners.
- Implement `src/graphics/camera.ts` with OrbitControls and preset view interpolation.
- Implement `src/graphics/lighting.ts` with directional sunlight, shadow biases, and ambient fill.
- Implement `src/graphics/proceduralTextures.ts` (canvas-based wood planks, woven rug, tile textures).
- Implement `src/graphics/roomView.ts` (walls, floor, window frame, baseboards).
- Implement `src/graphics/furnitureView.ts` (couch, coffee table, bookshelf, cat tree, food bowls, plant).

### Phase 5: Procedural Cat Model & Animation Rig
- Construct procedural cat geometry hierarchy in `src/graphics/catView.ts`:
  - Body, head, ears, muzzle, eyes, nose, whiskers.
  - 4 articulated legs (thigh + paw pivots).
  - Multi-segment tail chain.
- Implement procedural skeletal animation system:
  - 4-leg synchronized walk cycle synchronized with ground speed.
  - Idle breathing motion and tail swish sinusoidal oscillation.
  - Heading rotational interpolation and turn lean banking.

### Phase 6: Accessible 2D UI Overlay, ARIA Live & Final Integration
- Implement `src/ui/styles/` design tokens (clean, high-contrast, modern aesthetic).
- Implement `src/ui/overlay.ts` with mode switcher, camera preset selector, cat reset button, and status badges.
- Implement `src/ui/a11yAnnouncer.ts` for real-time `aria-live` screen-reader broadcasts.
- Implement `src/ui/loadingScreen.ts` and WebGL context loss/error recovery banner.
- Implement `src/ui/telemetryView.ts` for FPS and real-time debug telemetry.
- Connect domain simulation loop with Three.js rendering via `src/graphics/sceneManager.ts`.

### Phase 7: Verification, Test Execution & Quality Gate
- Run full Vitest suite (`npm run test`) verifying $\ge 80\%$ unit test coverage on all non-rendering logic.
- Verify zero console errors, smooth 60 FPS performance, and responsive resize handling.
- Verify full keyboard navigation and screen-reader friendliness.

---

## 5. Automated Test Plan

| Test Suite | File Path | Test Cases |
| :--- | :--- | :--- |
| **Vector Math** | `tests/math/vector2d.test.ts` | Operations (add, sub, scale, norm, dot, dist), zero-vector guards, angle calculations. |
| **PRNG Determinism** | `tests/math/prng.test.ts` | Identical seed produces identical sequence, uniform distribution across ranges. |
| **Boundary Clamping** | `tests/physics/boundary.test.ts` | Cat clamped within floor bounds, corner clamping, radius offset preservation. |
| **Obstacle Collision** | `tests/physics/collision.test.ts` | Circle-AABB overlap detection, swept circle continuous collision, multi-obstacle queries. |
| **Wall Sliding** | `tests/physics/sliding.test.ts` | Sliding against North/South/East/West walls and angled obstacle edges without sticking. |
| **Cat Behavior FSM** | `tests/ai/catFSM.test.ts` | State transitions (`idle` $\to$ `select_target` $\to$ `wandering` $\to$ `pausing`), timer decay. |
| **Avoidance Steering** | `tests/ai/steering.test.ts` | Lookahead sensor triggers deflection angle away from obstacles, trap escape triggers $180^\circ$ pivot. |
| **Input Translation** | `tests/input/inputTranslator.test.ts` | WASD and Arrow key mappings, mode toggling, keyup/keydown state preservation. |
| **Simulation Loop** | `tests/world/simulationLoop.test.ts` | Fixed 60Hz tick accumulator math, frame clamping during tab suspension. |

---

## 6. Risk Assessment & Mitigations

| Risk / Challenge | Potential Impact | Mitigation Strategy |
| :--- | :--- | :--- |
| **Tunneling / Wall Clipping** | Cat passes through thin walls or furniture on sudden frame drops. | Use continuous swept circle collision checking and fixed 60Hz simulation ticks independent of render frame rate. |
| **Oscillating in Corners** | Cat gets stuck rapidly pivoting back and forth between two adjacent obstacles. | Implement trap detection timer ($> 1.5\text{ s}$ obstruction) that forces a full $180^\circ$ turn and temporary wander target lockout. |
| **Performance Drops on Integrated GPUs** | Low framerate due to excessive shadow map calculations. | Optimize shadow camera frustum tightly around the room, use shadow map size $1024 \times 1024$ with PCFSoft shadows, and reuse geometries. |
| **External Asset Loading Failure** | Missing 3D models or textures break application startup. | Build all geometry (room, furniture, cat) procedurally using Three.js primitives and canvas-generated procedural textures; zero external 3D model dependencies required. |
| **Accessibility Non-Compliance** | 3D canvas is inaccessible to keyboard-only or screen-reader users. | Full 2D DOM overlay parity with accessible ARIA live regions, semantic buttons, visible focus indicators, and hotkey support. |

---

## 7. Next Action Items

Upon review and approval of this plan:
1. Initialize the project in `C:\Users\USER\.gemini\antigravity-cli\scratch\interactive-cat-room`.
2. Configure TypeScript, Vite, Vitest, and Three.js.
3. Implement core domain logic and automated test suites.
4. Build procedural 3D room, furniture, and animated cat entity.
5. Implement accessible UI overlay and complete end-to-end integration.
