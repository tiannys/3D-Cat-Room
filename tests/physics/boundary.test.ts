import { describe, it, expect } from 'vitest';
import { clampToRoomBounds, isInsideRoom } from '../../src/physics/boundary';
import type { RoomBounds } from '../../src/types/simulation';

describe('Room Boundary Clamping', () => {
  const bounds: RoomBounds = {
    minX: -5,
    maxX: 5,
    minZ: -4,
    maxZ: 4,
    height: 3.2
  };
  const radius = 0.28;

  it('keeps positions inside bounds unmodified', () => {
    const pos = { x: 0, z: 0 };
    const result = clampToRoomBounds(pos, bounds, radius);
    expect(result.collided).toBe(false);
    expect(result.position).toEqual({ x: 0, z: 0 });
    expect(result.normal).toBeNull();
    expect(isInsideRoom(pos, bounds, radius)).toBe(true);
  });

  it('clamps positions exceeding positive X boundary', () => {
    const pos = { x: 5.5, z: 1.0 };
    const result = clampToRoomBounds(pos, bounds, radius);
    expect(result.collided).toBe(true);
    expect(result.position.x).toBeCloseTo(bounds.maxX - radius);
    expect(result.position.z).toBeCloseTo(1.0);
    expect(result.normal?.x).toBeCloseTo(-1);
    expect(result.normal?.z).toBeCloseTo(0);
    expect(isInsideRoom(pos, bounds, radius)).toBe(false);
  });

  it('clamps positions exceeding negative Z boundary', () => {
    const pos = { x: 2.0, z: -4.5 };
    const result = clampToRoomBounds(pos, bounds, radius);
    expect(result.collided).toBe(true);
    expect(result.position.x).toBeCloseTo(2.0);
    expect(result.position.z).toBeCloseTo(bounds.minZ + radius);
    expect(result.normal?.x).toBeCloseTo(0);
    expect(result.normal?.z).toBeCloseTo(1);
  });

  it('clamps corner positions properly', () => {
    const pos = { x: -6.0, z: -6.0 };
    const result = clampToRoomBounds(pos, bounds, radius);
    expect(result.collided).toBe(true);
    expect(result.position.x).toBeCloseTo(bounds.minX + radius);
    expect(result.position.z).toBeCloseTo(bounds.minZ + radius);
    expect(result.normal).not.toBeNull();
  });
});
