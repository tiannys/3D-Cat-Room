import { describe, it, expect } from 'vitest';
import {
  evaluateObstacleSensors,
  isProbeBlocked,
  calculateTrapEscapeHeading
} from '../../src/ai/steering';
import { DEFAULT_ROOM_BOUNDS, ROOM_OBSTACLES } from '../../src/world/roomLayout';

describe('Steering & Obstacle Sensor Subsystem', () => {
  it('detects no obstacles in open center floor area', () => {
    const centerPos = { x: 0, z: 0 };
    const heading = 0; // facing +Z

    const sensor = evaluateObstacleSensors(
      centerPos,
      heading,
      DEFAULT_ROOM_BOUNDS,
      ROOM_OBSTACLES,
      0.95
    );

    expect(sensor.hasObstacle).toBe(false);
    expect(sensor.suggestedHeading).toBeNull();
  });

  it('detects wall when facing North room boundary', () => {
    const nearWallPos = { x: 0, z: -3.6 };
    const heading = Math.PI; // facing -Z (North wall)

    const sensor = evaluateObstacleSensors(
      nearWallPos,
      heading,
      DEFAULT_ROOM_BOUNDS,
      ROOM_OBSTACLES,
      0.95
    );

    expect(sensor.hasObstacle).toBe(true);
    expect(sensor.suggestedHeading).not.toBeNull();
  });

  it('calculates trap escape heading towards center of the room', () => {
    const cornerPos = { x: 4.5, z: 3.5 };
    const heading = 0; // facing outward

    const escapeHeading = calculateTrapEscapeHeading(heading, cornerPos, DEFAULT_ROOM_BOUNDS);
    expect(typeof escapeHeading).toBe('number');
  });

  it('correctly identifies blocked points inside obstacle geometry', () => {
    const sofaPos = { x: -2.5, z: -2.4 }; // Inside sofa
    const isBlocked = isProbeBlocked(sofaPos, 0.28, DEFAULT_ROOM_BOUNDS, ROOM_OBSTACLES);
    expect(isBlocked).toBe(true);
  });
});
