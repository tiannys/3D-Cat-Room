import type { CatState, ObstacleCollider, RoomBounds, Vector2D, WorldState } from '../types/simulation';
import type { PRNG } from '../math/prng';
import {
  createVector2D,
  distanceVector2D
} from '../math/vector2d';
import { evaluateObstacleSensors, isProbeBlocked } from './steering';

export class CatFSM {
  private trapTimer = 0;

  constructor(private readonly prng: PRNG) {}

  /**
   * Generates a random valid navigable destination within room bounds.
   */
  public selectNavigableWaypoint(
    currentPos: Vector2D,
    bounds: RoomBounds,
    obstacles: readonly ObstacleCollider[],
    catRadius = 0.28
  ): Vector2D {
    const margin = 0.9;
    const minX = bounds.minX + margin;
    const maxX = bounds.maxX - margin;
    const minZ = bounds.minZ + margin;
    const maxZ = bounds.maxZ - margin;

    for (let attempt = 0; attempt < 25; attempt++) {
      const candidate = createVector2D(
        this.prng.range(minX, maxX),
        this.prng.range(minZ, maxZ)
      );

      // Check distance from current position
      const dist = distanceVector2D(currentPos, candidate);
      if (dist < 1.2) continue;

      // Check if blocked by any obstacle with safety buffer
      if (!isProbeBlocked(candidate, catRadius + 0.35, bounds, obstacles)) {
        return candidate;
      }
    }

    // Fallback to room center
    return createVector2D(0, 0);
  }

  /**
   * Updates the autonomous FSM state for a single simulation tick.
   */
  public update(cat: CatState, world: WorldState, dt: number): void {
    cat.stateTimer -= dt;

    switch (cat.behaviorState) {
      case 'idle': {
        cat.isMoving = false;
        if (cat.stateTimer <= 0) {
          // Select target and transition to wandering
          cat.targetWaypoint = this.selectNavigableWaypoint(
            cat.position,
            world.roomBounds,
            world.obstacles
          );
          cat.behaviorState = 'wandering';
          cat.stateTimer = this.prng.range(4.0, 9.0);
          cat.isMoving = true;
          this.trapTimer = 0;
        }
        break;
      }

      case 'wandering': {
        cat.isMoving = true;

        if (!cat.targetWaypoint) {
          cat.targetWaypoint = this.selectNavigableWaypoint(
            cat.position,
            world.roomBounds,
            world.obstacles
          );
        }

        const distToTarget = distanceVector2D(cat.position, cat.targetWaypoint);

        // Check if reached destination or timer expired
        if (distToTarget < 0.45 || cat.stateTimer <= 0) {
          cat.behaviorState = this.prng.boolean(0.65) ? 'pausing' : 'idle';
          cat.stateTimer = this.prng.range(1.8, 4.2);
          cat.targetWaypoint = null;
          cat.isMoving = false;
          this.trapTimer = 0;
          break;
        }

        // Sensor evaluation
        const sensor = evaluateObstacleSensors(
          cat.position,
          cat.heading,
          world.roomBounds,
          world.obstacles
        );

        if (sensor.hasObstacle && sensor.suggestedHeading !== null) {
          cat.behaviorState = 'avoiding_obstacle';
          cat.stateTimer = this.prng.range(0.8, 1.6);
          // Adjust heading toward suggested deflection
          cat.heading = sensor.suggestedHeading;
        }
        break;
      }

      case 'avoiding_obstacle': {
        cat.isMoving = true;

        // Check if still obstructed
        const sensor = evaluateObstacleSensors(
          cat.position,
          cat.heading,
          world.roomBounds,
          world.obstacles
        );

        if (sensor.hasObstacle) {
          this.trapTimer += dt;
          if (this.trapTimer > 1.5) {
            // Trapped: force 180 flip and pick new target
            cat.heading += Math.PI + this.prng.range(-0.4, 0.4);
            cat.targetWaypoint = this.selectNavigableWaypoint(
              cat.position,
              world.roomBounds,
              world.obstacles
            );
            this.trapTimer = 0;
          } else if (sensor.suggestedHeading !== null) {
            cat.heading = sensor.suggestedHeading;
          }
        } else {
          this.trapTimer = 0;
        }

        if (cat.stateTimer <= 0) {
          cat.behaviorState = 'wandering';
          cat.stateTimer = this.prng.range(3.0, 7.0);
        }
        break;
      }

      case 'pausing': {
        cat.isMoving = false;
        if (cat.stateTimer <= 0) {
          cat.behaviorState = 'idle';
          cat.stateTimer = this.prng.range(1.5, 3.5);
        }
        break;
      }

      case 'turning': {
        if (cat.stateTimer <= 0) {
          cat.behaviorState = 'wandering';
          cat.stateTimer = this.prng.range(3.0, 6.0);
          cat.isMoving = true;
        }
        break;
      }
    }
  }
}
