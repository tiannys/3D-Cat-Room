import type { Vector2D } from '../types/simulation';
import {
  createVector2D,
  dotVector2D,
  normalizeVector2D,
  scaleVector2D,
  subVector2D
} from '../math/vector2d';

/**
 * Computes the tangent slide velocity vector when an entity with velocity v collides
 * with a surface having unit outward normal n.
 *
 * Formula: v_slide = v - (v . n) * n (only if moving into the wall, i.e., v . n < 0)
 *
 * @param velocity Current velocity vector
 * @param normal Collision contact normal (pointing away from obstacle)
 * @param friction Friction factor [0 = full stop on contact, 1 = frictionless glide]
 */
export function calculateSlideVelocity(
  velocity: Vector2D,
  normal: Vector2D,
  friction = 0.95
): Vector2D {
  const normN = normalizeVector2D(normal);
  if (normN.x === 0 && normN.z === 0) {
    return { x: velocity.x * friction, z: velocity.z * friction };
  }

  const dot = dotVector2D(velocity, normN);

  // If moving away from the obstacle, velocity is unrestricted
  if (dot >= 0) {
    return createVector2D(velocity.x, velocity.z);
  }

  // Remove the velocity component into the wall normal
  const normalComponent = scaleVector2D(normN, dot);
  const slide = subVector2D(velocity, normalComponent);

  return scaleVector2D(slide, friction);
}
