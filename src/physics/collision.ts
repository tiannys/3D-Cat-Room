import type { ObstacleCollider, Vector2D } from '../types/simulation';
import {
  createVector2D,
  distanceVector2D,
  normalizeVector2D,
  subVector2D,
  addVector2D,
  scaleVector2D
} from '../math/vector2d';

export interface CollisionResult {
  collided: boolean;
  penetration: number;
  normal: Vector2D;
  closestPoint: Vector2D;
}

/**
 * Tests collision between a 2D circle and an AABB box obstacle.
 */
export function checkCircleBoxCollision(
  circleCenter: Vector2D,
  circleRadius: number,
  boxCenter: Vector2D,
  boxSize: Vector2D // width (X) and depth (Z)
): CollisionResult {
  const halfW = boxSize.x / 2;
  const halfD = boxSize.z / 2;

  const minX = boxCenter.x - halfW;
  const maxX = boxCenter.x + halfW;
  const minZ = boxCenter.z - halfD;
  const maxZ = boxCenter.z + halfD;

  // Closest point on the AABB clamped to box bounds
  const clampedX = Math.max(minX, Math.min(circleCenter.x, maxX));
  const clampedZ = Math.max(minZ, Math.min(circleCenter.z, maxZ));

  const isInside = circleCenter.x >= minX && circleCenter.x <= maxX &&
                   circleCenter.z >= minZ && circleCenter.z <= maxZ;

  if (isInside) {
    // Circle center is inside the box: find shortest exit to edge
    const distToMinX = circleCenter.x - minX;
    const distToMaxX = maxX - circleCenter.x;
    const distToMinZ = circleCenter.z - minZ;
    const distToMaxZ = maxZ - circleCenter.z;

    const minDist = Math.min(distToMinX, distToMaxX, distToMinZ, distToMaxZ);

    let normal = createVector2D(0, 0);
    if (minDist === distToMinX) {
      normal = createVector2D(-1, 0);
    } else if (minDist === distToMaxX) {
      normal = createVector2D(1, 0);
    } else if (minDist === distToMinZ) {
      normal = createVector2D(0, -1);
    } else {
      normal = createVector2D(0, 1);
    }

    return {
      collided: true,
      penetration: minDist + circleRadius,
      normal,
      closestPoint: createVector2D(clampedX, clampedZ)
    };
  }

  // Circle center is outside the box
  const diff = subVector2D(circleCenter, createVector2D(clampedX, clampedZ));
  const dist = Math.sqrt(diff.x * diff.x + diff.z * diff.z);

  if (dist < circleRadius) {
    const penetration = circleRadius - dist;
    const normal = dist > 1e-6 
      ? createVector2D(diff.x / dist, diff.z / dist)
      : createVector2D(0, 1);

    return {
      collided: true,
      penetration,
      normal,
      closestPoint: createVector2D(clampedX, clampedZ)
    };
  }

  return {
    collided: false,
    penetration: 0,
    normal: createVector2D(0, 0),
    closestPoint: createVector2D(clampedX, clampedZ)
  };
}

/**
 * Tests collision between a 2D circle and a cylinder obstacle.
 */
export function checkCircleCylinderCollision(
  circleCenter: Vector2D,
  circleRadius: number,
  cylCenter: Vector2D,
  cylRadius: number
): CollisionResult {
  const dist = distanceVector2D(circleCenter, cylCenter);
  const totalRadius = circleRadius + cylRadius;

  if (dist < totalRadius) {
    const penetration = totalRadius - dist;
    let normal = createVector2D(0, 1);
    if (dist > 1e-6) {
      normal = normalizeVector2D(subVector2D(circleCenter, cylCenter));
    }
    const closestPoint = addVector2D(cylCenter, scaleVector2D(normal, cylRadius));
    return {
      collided: true,
      penetration,
      normal,
      closestPoint
    };
  }

  return {
    collided: false,
    penetration: 0,
    normal: createVector2D(0, 0),
    closestPoint: cylCenter
  };
}

/**
 * Checks and resolves collision of a circle against a list of static obstacle colliders.
 * Returns the adjusted position and contact normals.
 */
export function resolveObstacleCollisions(
  position: Vector2D,
  radius: number,
  obstacles: readonly ObstacleCollider[],
  maxIterations = 3
): { position: Vector2D; collided: boolean; normal: Vector2D | null; hitObstacle: ObstacleCollider | null } {
  let resolvedPos = createVector2D(position.x, position.z);
  let totalCollided = false;
  let lastNormal: Vector2D | null = null;
  let hitObstacle: ObstacleCollider | null = null;

  for (let iter = 0; iter < maxIterations; iter++) {
    let movedThisIteration = false;

    for (const obstacle of obstacles) {
      let result: CollisionResult;
      if (obstacle.type === 'cylinder') {
        result = checkCircleCylinderCollision(
          resolvedPos,
          radius,
          obstacle.position,
          obstacle.size.x
        );
      } else {
        result = checkCircleBoxCollision(
          resolvedPos,
          radius,
          obstacle.position,
          obstacle.size
        );
      }

      if (result.collided && result.penetration > 0.0001) {
        resolvedPos = addVector2D(
          resolvedPos,
          scaleVector2D(result.normal, result.penetration)
        );
        totalCollided = true;
        lastNormal = result.normal;
        hitObstacle = obstacle;
        movedThisIteration = true;
      }
    }

    if (!movedThisIteration) {
      break;
    }
  }

  return {
    position: resolvedPos,
    collided: totalCollided,
    normal: lastNormal,
    hitObstacle
  };
}
