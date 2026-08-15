import { describe, it, expect } from 'vitest';
import {
  createInitialCatState,
  createInitialWorldState,
  resetCatInWorldState,
  setWorldControlMode
} from '../../src/world/worldState';

describe('World State Management', () => {
  it('creates initial cat state with valid defaults', () => {
    const cat = createInitialCatState();
    expect(cat.position).toEqual({ x: 0, z: 1.5 });
    expect(cat.heading).toBe(0);
    expect(cat.speed).toBe(0);
    expect(cat.behaviorState).toBe('idle');
  });

  it('creates initial world state with bounds and obstacles', () => {
    const world = createInitialWorldState();
    expect(world.roomBounds.maxX).toBe(5.0);
    expect(world.obstacles.length).toBe(6);
    expect(world.controlMode).toBe('autonomous');
  });

  it('resets cat in world state to spawn position', () => {
    const world = createInitialWorldState();
    world.cat.position = { x: 3.0, z: 3.0 };
    resetCatInWorldState(world);
    expect(world.cat.position).toEqual({ x: 0, z: 1.5 });
  });

  it('switches control mode properly and clears waypoints', () => {
    const world = createInitialWorldState();
    world.cat.targetWaypoint = { x: 2, z: 2 };
    world.cat.behaviorState = 'wandering';

    setWorldControlMode(world, 'manual');
    expect(world.controlMode).toBe('manual');
    expect(world.cat.targetWaypoint).toBeNull();
    expect(world.cat.behaviorState).toBe('idle');
  });
});
