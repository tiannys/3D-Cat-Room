import { describe, it, expect } from 'vitest';
import { CatController } from '../../src/ai/catController';
import { PRNG } from '../../src/math/prng';
import { createInitialWorldState, setWorldControlMode } from '../../src/world/worldState';
import { createEmptyInputCommands } from '../../src/input/inputTranslator';

describe('Dual-Mode Cat Controller Integration', () => {
  it('updates autonomous movement and physics integration', () => {
    const prng = new PRNG(100);
    const controller = new CatController(prng);
    const world = createInitialWorldState();
    const input = createEmptyInputCommands();

    // In autonomous mode, tick multiple frames
    for (let i = 0; i < 60; i++) {
      controller.update(world, input, 1 / 60);
    }

    expect(world.cat.position.x).toBeGreaterThan(world.roomBounds.minX);
    expect(world.cat.position.x).toBeLessThan(world.roomBounds.maxX);
    expect(world.cat.position.z).toBeGreaterThan(world.roomBounds.minZ);
    expect(world.cat.position.z).toBeLessThan(world.roomBounds.maxZ);
  });

  it('responds to manual WASD keyboard controls', () => {
    const prng = new PRNG(100);
    const controller = new CatController(prng);
    const world = createInitialWorldState();
    setWorldControlMode(world, 'manual');

    const input = createEmptyInputCommands();
    input.moveForward = true;

    // Heading is 0 (+Z), so moving forward increases Z
    const initialZ = world.cat.position.z;
    for (let i = 0; i < 30; i++) {
      controller.update(world, input, 1 / 60);
    }

    expect(world.cat.position.z).toBeGreaterThan(initialZ);
    expect(world.cat.speed).toBeGreaterThan(0);
    expect(world.cat.isMoving).toBe(true);
  });

  it('turns cat in manual mode', () => {
    const prng = new PRNG(100);
    const controller = new CatController(prng);
    const world = createInitialWorldState();
    setWorldControlMode(world, 'manual');

    const input = createEmptyInputCommands();
    input.turnLeft = true;

    const initialHeading = world.cat.heading;
    controller.update(world, input, 1 / 60);
    expect(world.cat.heading).toBeLessThan(initialHeading);
  });
});
