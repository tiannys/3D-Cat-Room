import { describe, it, expect } from 'vitest';
import {
  createVector2D,
  cloneVector2D,
  addVector2D,
  subVector2D,
  scaleVector2D,
  lengthSqVector2D,
  lengthVector2D,
  normalizeVector2D,
  distanceSqVector2D,
  distanceVector2D,
  dotVector2D,
  crossVector2D,
  angleFromVector2D,
  vector2DFromAngle,
  rotateVector2D,
  lerpVector2D,
  clampLengthVector2D,
  normalizeAngleDifference
} from '../../src/math/vector2d';

describe('Vector2D Math Utility', () => {
  it('creates and clones vectors', () => {
    const v1 = createVector2D(3, 4);
    expect(v1).toEqual({ x: 3, z: 4 });
    const v2 = cloneVector2D(v1);
    expect(v2).toEqual({ x: 3, z: 4 });
    expect(v2).not.toBe(v1);
  });

  it('performs basic arithmetic: add, sub, scale', () => {
    const a = createVector2D(1, 2);
    const b = createVector2D(3, 4);
    expect(addVector2D(a, b)).toEqual({ x: 4, z: 6 });
    expect(subVector2D(a, b)).toEqual({ x: -2, z: -2 });
    expect(scaleVector2D(a, 2.5)).toEqual({ x: 2.5, z: 5.0 });
  });

  it('computes length, lengthSq, normalize, distance', () => {
    const v = createVector2D(3, 4);
    expect(lengthSqVector2D(v)).toBe(25);
    expect(lengthVector2D(v)).toBe(5);

    const norm = normalizeVector2D(v);
    expect(norm.x).toBeCloseTo(0.6);
    expect(norm.z).toBeCloseTo(0.8);

    const zero = createVector2D(0, 0);
    expect(normalizeVector2D(zero)).toEqual({ x: 0, z: 0 });

    const p1 = createVector2D(1, 1);
    const p2 = createVector2D(4, 5);
    expect(distanceSqVector2D(p1, p2)).toBe(25);
    expect(distanceVector2D(p1, p2)).toBe(5);
  });

  it('computes dot and cross products', () => {
    const a = createVector2D(1, 0);
    const b = createVector2D(0, 1);
    expect(dotVector2D(a, b)).toBe(0);
    expect(crossVector2D(a, b)).toBe(1);

    const c = createVector2D(2, 3);
    const d = createVector2D(4, 5);
    expect(dotVector2D(c, d)).toBe(2 * 4 + 3 * 5);
    expect(crossVector2D(c, d)).toBe(2 * 5 - 3 * 4);
  });

  it('converts to/from angles correctly', () => {
    const angle0 = 0; // +Z
    const v0 = vector2DFromAngle(angle0);
    expect(v0.x).toBeCloseTo(0);
    expect(v0.z).toBeCloseTo(1);
    expect(angleFromVector2D(v0)).toBeCloseTo(0);

    const angle90 = Math.PI / 2; // +X
    const v90 = vector2DFromAngle(angle90);
    expect(v90.x).toBeCloseTo(1);
    expect(v90.z).toBeCloseTo(0);
    expect(angleFromVector2D(v90)).toBeCloseTo(Math.PI / 2);
  });

  it('rotates vectors', () => {
    const v = createVector2D(1, 0);
    const rotated = rotateVector2D(v, Math.PI / 2);
    expect(rotated.x).toBeCloseTo(0);
    expect(rotated.z).toBeCloseTo(-1);
  });

  it('interpolates lerp and clamps length', () => {
    const a = createVector2D(0, 0);
    const b = createVector2D(10, 20);
    expect(lerpVector2D(a, b, 0.5)).toEqual({ x: 5, z: 10 });
    expect(lerpVector2D(a, b, -0.5)).toEqual({ x: 0, z: 0 });
    expect(lerpVector2D(a, b, 1.5)).toEqual({ x: 10, z: 20 });

    const longV = createVector2D(30, 40); // len 50
    const clamped = clampLengthVector2D(longV, 10);
    expect(lengthVector2D(clamped)).toBeCloseTo(10);
    expect(clamped.x).toBeCloseTo(6);
    expect(clamped.z).toBeCloseTo(8);

    const shortV = createVector2D(3, 4);
    expect(clampLengthVector2D(shortV, 10)).toEqual({ x: 3, z: 4 });
  });

  it('normalizes angle differences correctly', () => {
    expect(normalizeAngleDifference(Math.PI / 2, 0)).toBeCloseTo(Math.PI / 2);
    expect(normalizeAngleDifference(0, Math.PI / 2)).toBeCloseTo(-Math.PI / 2);
    expect(normalizeAngleDifference(Math.PI, -Math.PI / 2)).toBeCloseTo(-Math.PI / 2);
    expect(normalizeAngleDifference(-Math.PI, Math.PI / 2)).toBeCloseTo(Math.PI / 2);
  });
});
