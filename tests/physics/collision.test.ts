import { describe, it, expect } from 'vitest';
import {
  checkCircleBoxCollision,
  checkCircleCylinderCollision,
  resolveObstacleCollisions
} from '../../src/physics/collision';
import type { ObstacleCollider } from '../../src/types/simulation';

describe('Spatial Collision Detection & Resolution', () => {
  it('detects no collision when circle is far from box', () => {
    const res = checkCircleBoxCollision(
      { x: 0, z: 0 },
      0.3,
      { x: 5, z: 5 },
      { x: 2, z: 2 }
    );
    expect(res.collided).toBe(false);
  });

  it('detects collision when circle penetrates box face', () => {
    // Box centered at (0,0), size (2,2) -> spans [-1, 1] in X and Z
    // Circle at (1.1, 0) with radius 0.3 -> penetrates by 0.2
    const res = checkCircleBoxCollision(
      { x: 1.1, z: 0 },
      0.3,
      { x: 0, z: 0 },
      { x: 2, z: 2 }
    );
    expect(res.collided).toBe(true);
    expect(res.penetration).toBeCloseTo(0.2);
    expect(res.normal.x).toBeCloseTo(1);
    expect(res.normal.z).toBeCloseTo(0);
  });

  it('handles circle centered inside box', () => {
    // Circle at (0.9, 0), radius 0.3 inside [-1, 1]x[-1, 1]
    const res = checkCircleBoxCollision(
      { x: 0.9, z: 0 },
      0.3,
      { x: 0, z: 0 },
      { x: 2, z: 2 }
    );
    expect(res.collided).toBe(true);
    expect(res.normal.x).toBeCloseTo(1);
  });

  it('detects cylinder collision', () => {
    // Cyl at (0,0) radius 0.5. Circle at (0.8, 0) radius 0.4. Total radius 0.9, dist 0.8 -> penetration 0.1
    const res = checkCircleCylinderCollision(
      { x: 0.8, z: 0 },
      0.4,
      { x: 0, z: 0 },
      0.5
    );
    expect(res.collided).toBe(true);
    expect(res.penetration).toBeCloseTo(0.1);
    expect(res.normal.x).toBeCloseTo(1);
    expect(res.normal.z).toBeCloseTo(0);
  });

  it('resolves multi-obstacle collisions smoothly', () => {
    const obstacles: ObstacleCollider[] = [
      {
        id: 'table',
        name: 'Table',
        type: 'box',
        position: { x: 0, z: 0 },
        size: { x: 2, z: 1.2 },
        height: 0.5
      },
      {
        id: 'plant',
        name: 'Plant',
        type: 'cylinder',
        position: { x: 3, z: 3 },
        size: { x: 0.4, z: 0.4 },
        height: 1.0
      }
    ];

    // Query point touching table
    const result = resolveObstacleCollisions(
      { x: 1.1, z: 0 },
      0.3,
      obstacles
    );
    expect(result.collided).toBe(true);
    expect(result.position.x).toBeGreaterThan(1.29);
  });
});
