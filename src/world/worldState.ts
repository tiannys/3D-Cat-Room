import type { CatState, ControlMode, Vector2D, WorldState } from '../types/simulation';
import { cloneVector2D, createVector2D } from '../math/vector2d';
import { DEFAULT_CAT_SPAWN, DEFAULT_ROOM_BOUNDS, ROOM_OBSTACLES } from './roomLayout';

export function createInitialCatState(spawnPos: Vector2D = DEFAULT_CAT_SPAWN): CatState {
  return {
    position: cloneVector2D(spawnPos),
    heading: 0, // facing +Z
    velocity: createVector2D(0, 0),
    speed: 0,
    behaviorState: 'idle',
    stateTimer: 2.5,
    targetWaypoint: null,
    isMoving: false
  };
}

export function createInitialWorldState(): WorldState {
  return {
    roomBounds: { ...DEFAULT_ROOM_BOUNDS },
    obstacles: ROOM_OBSTACLES.map(o => ({
      ...o,
      position: cloneVector2D(o.position),
      size: cloneVector2D(o.size)
    })),
    cat: createInitialCatState(),
    controlMode: 'autonomous',
    simTime: 0,
    tickCount: 0
  };
}

export function resetCatInWorldState(
  world: WorldState,
  spawnPos: Vector2D = DEFAULT_CAT_SPAWN
): void {
  world.cat = createInitialCatState(spawnPos);
}

export function setWorldControlMode(world: WorldState, mode: ControlMode): void {
  world.controlMode = mode;
  if (mode === 'manual') {
    world.cat.targetWaypoint = null;
    if (world.cat.behaviorState === 'wandering' || world.cat.behaviorState === 'avoiding_obstacle') {
      world.cat.behaviorState = 'idle';
    }
  }
}
