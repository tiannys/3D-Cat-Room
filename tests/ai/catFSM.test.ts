import { describe, it, expect } from 'vitest';
import { CatFSM } from '../../src/ai/catFSM';
import { PRNG } from '../../src/math/prng';
import { createInitialWorldState } from '../../src/world/worldState';
import { distanceVector2D } from '../../src/math/vector2d';

describe('Cat Autonomous Finite State Machine (FSM)', () => {
  it('selects valid navigable waypoint within room bounds and away from obstacles', () => {
    const prng = new PRNG(1337);
    const fsm = new CatFSM(prng);
    const world = createInitialWorldState();

    const target = fsm.selectNavigableWaypoint(
      world.cat.position,
      world.roomBounds,
      world.obstacles
    );

    expect(target.x).toBeGreaterThan(world.roomBounds.minX);
    expect(target.x).toBeLessThan(world.roomBounds.maxX);
    expect(target.z).toBeGreaterThan(world.roomBounds.minZ);
    expect(target.z).toBeLessThan(world.roomBounds.maxZ);
    expect(distanceVector2D(world.cat.position, target)).toBeGreaterThan(1.0);
  });

  it('transitions from idle to wandering after state timer countdown', () => {
    const prng = new PRNG(42);
    const fsm = new CatFSM(prng);
    const world = createInitialWorldState();

    world.cat.behaviorState = 'idle';
    world.cat.stateTimer = 0.5;

    // Tick 0.6s -> timer expires
    fsm.update(world.cat, world, 0.6);

    expect(world.cat.behaviorState).toBe('wandering');
    expect(world.cat.targetWaypoint).not.toBeNull();
    expect(world.cat.isMoving).toBe(true);
  });

  it('transitions from wandering to pausing/idle when reaching target', () => {
    const prng = new PRNG(77);
    const fsm = new CatFSM(prng);
    const world = createInitialWorldState();

    world.cat.behaviorState = 'wandering';
    world.cat.targetWaypoint = { x: 0.1, z: 1.5 }; // Close to cat position (0, 1.5)
    world.cat.stateTimer = 5.0;

    fsm.update(world.cat, world, 0.1);

    expect(['pausing', 'idle']).toContain(world.cat.behaviorState);
    expect(world.cat.targetWaypoint).toBeNull();
  });

  it('transitions from pausing to idle when pause timer expires', () => {
    const prng = new PRNG(88);
    const fsm = new CatFSM(prng);
    const world = createInitialWorldState();

    world.cat.behaviorState = 'pausing';
    world.cat.stateTimer = 0.2;

    fsm.update(world.cat, world, 0.3);
    expect(world.cat.behaviorState).toBe('idle');
  });

  it('handles avoiding_obstacle state and trap recovery timer', () => {
    const prng = new PRNG(99);
    const fsm = new CatFSM(prng);
    const world = createInitialWorldState();

    world.cat.behaviorState = 'avoiding_obstacle';
    world.cat.stateTimer = 0.2;

    fsm.update(world.cat, world, 0.3);
    expect(world.cat.behaviorState).toBe('wandering');
  });

  it('transitions from turning to wandering', () => {
    const prng = new PRNG(101);
    const fsm = new CatFSM(prng);
    const world = createInitialWorldState();

    world.cat.behaviorState = 'turning';
    world.cat.stateTimer = 0.1;

    fsm.update(world.cat, world, 0.2);
    expect(world.cat.behaviorState).toBe('wandering');
  });
});
