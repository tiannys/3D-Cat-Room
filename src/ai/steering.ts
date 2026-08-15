import type { ObstacleCollider, RoomBounds, Vector2D } from '../types/simulation';
import {
  addVector2D,
  angleFromVector2D,
  createVector2D,
  normalizeAngleDifference,
  vector2DFromAngle
} from '../math/vector2d';
import { checkCircleBoxCollision, checkCircleCylinderCollision } from '../physics/collision';
import { isInsideRoom } from '../physics/boundary';

export interface SteeringSensorResult {
  hasObstacle: boolean;
  leftBlocked: boolean;
  centerBlocked: boolean;
  rightBlocked: boolean;
  suggestedHeading: number | null;
  distanceToObstacle: number;
}

/**
 * Checks if a probe point with radius collides with any room boundary or obstacle.
 */
export function isProbeBlocked(
  point: Vector2D,
  radius: number,
  bounds: RoomBounds,
  obstacles: readonly ObstacleCollider[]
): boolean {
  if (!isInsideRoom(point, bounds, radius)) {
    return true;
  }

  for (const obs of obstacles) {
    if (obs.type === 'cylinder') {
      const res = checkCircleCylinderCollision(point, radius, obs.position, obs.size.x);
      if (res.collided) return true;
    } else {
      const res = checkCircleBoxCollision(point, radius, obs.position, obs.size);
      if (res.collided) return true;
    }
  }

  return false;
}

/**
 * Casts forward and side whisker sensors to detect upcoming obstacles.
 */
export function evaluateObstacleSensors(
  position: Vector2D,
  heading: number,
  bounds: RoomBounds,
  obstacles: readonly ObstacleCollider[],
  lookaheadDist = 0.95,
  catRadius = 0.28
): SteeringSensorResult {
  const whiskerAngle = 0.55; // ~31.5 degrees
  const sideDist = lookaheadDist * 0.8;

  // Center probe
  const centerOffset = vector2DFromAngle(heading, lookaheadDist);
  const centerProbe = addVector2D(position, centerOffset);
  const centerBlocked = isProbeBlocked(centerProbe, catRadius, bounds, obstacles);

  // Left whisker probe
  const leftHeading = heading - whiskerAngle;
  const leftOffset = vector2DFromAngle(leftHeading, sideDist);
  const leftProbe = addVector2D(position, leftOffset);
  const leftBlocked = isProbeBlocked(leftProbe, catRadius * 0.8, bounds, obstacles);

  // Right whisker probe
  const rightHeading = heading + whiskerAngle;
  const rightOffset = vector2DFromAngle(rightHeading, sideDist);
  const rightProbe = addVector2D(position, rightOffset);
  const rightBlocked = isProbeBlocked(rightProbe, catRadius * 0.8, bounds, obstacles);

  const hasObstacle = centerBlocked || leftBlocked || rightBlocked;

  let suggestedHeading: number | null = null;
  let distanceToObstacle = lookaheadDist;

  if (hasObstacle) {
    distanceToObstacle = centerBlocked ? lookaheadDist * 0.5 : lookaheadDist * 0.8;

    if (centerBlocked) {
      // Both or center blocked: check if left or right is clearer
      if (!leftBlocked && rightBlocked) {
        suggestedHeading = heading - Math.PI / 3; // Turn left 60 deg
      } else if (!rightBlocked && leftBlocked) {
        suggestedHeading = heading + Math.PI / 3; // Turn right 60 deg
      } else {
        // Both sides blocked or center only blocked: choose wider turn
        suggestedHeading = heading + (leftBlocked ? Math.PI * 0.75 : -Math.PI * 0.75);
      }
    } else if (leftBlocked) {
      // Veer right
      suggestedHeading = heading + Math.PI / 4;
    } else if (rightBlocked) {
      // Veer left
      suggestedHeading = heading - Math.PI / 4;
    }
  }

  return {
    hasObstacle,
    leftBlocked,
    centerBlocked,
    rightBlocked,
    suggestedHeading,
    distanceToObstacle
  };
}

/**
 * Calculates emergency escape heading when trapped against walls/corners.
 */
export function calculateTrapEscapeHeading(
  currentHeading: number,
  currentPos: Vector2D,
  bounds: RoomBounds
): number {
  // Turn 180 degrees plus a bias toward room center
  const center = createVector2D(
    (bounds.minX + bounds.maxX) / 2,
    (bounds.minZ + bounds.maxZ) / 2
  );
  const toCenter = addVector2D(center, { x: -currentPos.x, z: -currentPos.z });
  const centerHeading = angleFromVector2D(toCenter);

  // Blend reverse heading with direction to center
  const reverseHeading = currentHeading + Math.PI;
  const blend = normalizeAngleDifference(centerHeading, reverseHeading);
  return reverseHeading + blend * 0.5;
}
