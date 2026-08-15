import type { RoomBounds, Vector2D } from '../types/simulation';
import { createVector2D } from '../math/vector2d';

export interface BoundaryClampResult {
  position: Vector2D;
  collided: boolean;
  normal: Vector2D | null;
}

/**
 * Clamps a 2D position within the interior bounds of the room, taking entity radius into account.
 */
export function clampToRoomBounds(
  pos: Vector2D,
  bounds: RoomBounds,
  radius = 0.28
): BoundaryClampResult {
  const minX = bounds.minX + radius;
  const maxX = bounds.maxX - radius;
  const minZ = bounds.minZ + radius;
  const maxZ = bounds.maxZ - radius;

  let x = pos.x;
  let z = pos.z;
  let collided = false;
  let normalX = 0;
  let normalZ = 0;

  if (x < minX) {
    x = minX;
    collided = true;
    normalX = 1; // Wall points right (+X)
  } else if (x > maxX) {
    x = maxX;
    collided = true;
    normalX = -1; // Wall points left (-X)
  }

  if (z < minZ) {
    z = minZ;
    collided = true;
    normalZ = 1; // Wall points down (+Z)
  } else if (z > maxZ) {
    z = maxZ;
    collided = true;
    normalZ = -1; // Wall points up (-Z)
  }

  let normal: Vector2D | null = null;
  if (collided) {
    const len = Math.sqrt(normalX * normalX + normalZ * normalZ);
    normal = createVector2D(normalX / len, normalZ / len);
  }

  return {
    position: createVector2D(x, z),
    collided,
    normal
  };
}

/**
 * Checks if a position is completely inside the room bounds with given radius.
 */
export function isInsideRoom(
  pos: Vector2D,
  bounds: RoomBounds,
  radius = 0.28
): boolean {
  const minX = bounds.minX + radius;
  const maxX = bounds.maxX - radius;
  const minZ = bounds.minZ + radius;
  const maxZ = bounds.maxZ - radius;

  return pos.x >= minX && pos.x <= maxX && pos.z >= minZ && pos.z <= maxZ;
}
