import type { Vector2D } from '../types/simulation';

export function createVector2D(x = 0, z = 0): Vector2D {
  return { x, z };
}

export function cloneVector2D(v: Vector2D): Vector2D {
  return { x: v.x, z: v.z };
}

export function addVector2D(a: Vector2D, b: Vector2D): Vector2D {
  return { x: a.x + b.x, z: a.z + b.z };
}

export function subVector2D(a: Vector2D, b: Vector2D): Vector2D {
  return { x: a.x - b.x, z: a.z - b.z };
}

export function scaleVector2D(v: Vector2D, s: number): Vector2D {
  return { x: v.x * s, z: v.z * s };
}

export function lengthSqVector2D(v: Vector2D): number {
  return v.x * v.x + v.z * v.z;
}

export function lengthVector2D(v: Vector2D): number {
  return Math.sqrt(lengthSqVector2D(v));
}

export function normalizeVector2D(v: Vector2D): Vector2D {
  const len = lengthVector2D(v);
  if (len < 1e-6) {
    return { x: 0, z: 0 };
  }
  return { x: v.x / len, z: v.z / len };
}

export function distanceSqVector2D(a: Vector2D, b: Vector2D): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return dx * dx + dz * dz;
}

export function distanceVector2D(a: Vector2D, b: Vector2D): number {
  return Math.sqrt(distanceSqVector2D(a, b));
}

export function dotVector2D(a: Vector2D, b: Vector2D): number {
  return a.x * b.x + a.z * b.z;
}

export function crossVector2D(a: Vector2D, b: Vector2D): number {
  return a.x * b.z - a.z * b.x;
}

/**
 * Returns the direction angle in radians where 0 is facing +Z, PI/2 is facing +X.
 */
export function angleFromVector2D(v: Vector2D): number {
  return Math.atan2(v.x, v.z);
}

/**
 * Creates a direction vector from an angle in radians where 0 is +Z.
 */
export function vector2DFromAngle(angle: number, length = 1): Vector2D {
  return {
    x: Math.sin(angle) * length,
    z: Math.cos(angle) * length
  };
}

export function rotateVector2D(v: Vector2D, angle: number): Vector2D {
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  return {
    x: v.x * cos + v.z * sin,
    z: -v.x * sin + v.z * cos
  };
}

export function lerpVector2D(a: Vector2D, b: Vector2D, t: number): Vector2D {
  const clampedT = Math.max(0, Math.min(1, t));
  return {
    x: a.x + (b.x - a.x) * clampedT,
    z: a.z + (b.z - a.z) * clampedT
  };
}

export function clampLengthVector2D(v: Vector2D, maxLength: number): Vector2D {
  const len = lengthVector2D(v);
  if (len > maxLength && len > 1e-6) {
    const s = maxLength / len;
    return { x: v.x * s, z: v.z * s };
  }
  return cloneVector2D(v);
}

/**
 * Computes the shortest signed difference between two angles in radians [-PI, PI].
 */
export function normalizeAngleDifference(target: number, current: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) {
    diff -= Math.PI * 2;
  } else if (diff < -Math.PI) {
    diff += Math.PI * 2;
  }
  return diff;
}
