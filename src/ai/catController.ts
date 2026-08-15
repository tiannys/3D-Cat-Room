import type { CatState, WorldState } from '../types/simulation';
import type { InputCommands } from '../types/input';
import {
  addVector2D,
  angleFromVector2D,
  createVector2D,
  lengthVector2D,
  normalizeAngleDifference,
  normalizeVector2D,
  scaleVector2D,
  subVector2D,
  vector2DFromAngle
} from '../math/vector2d';
import { clampToRoomBounds } from '../physics/boundary';
import { resolveObstacleCollisions } from '../physics/collision';
import { calculateSlideVelocity } from '../physics/sliding';
import { CatFSM } from './catFSM';
import type { PRNG } from '../math/prng';

export class CatController {
  private readonly fsm: CatFSM;
  public readonly maxForwardSpeed = 1.6;
  public readonly maxBackwardSpeed = 0.8;
  public readonly acceleration = 3.2;
  public readonly deceleration = 6.0;
  public readonly turnSpeed = 2.8; // rad/s
  public readonly catRadius = 0.28;

  constructor(prng: PRNG) {
    this.fsm = new CatFSM(prng);
  }

  /**
   * Primary simulation tick update for the cat entity.
   */
  public update(
    world: WorldState,
    input: InputCommands,
    dt: number
  ): void {
    const cat = world.cat;

    if (world.controlMode === 'autonomous') {
      this.updateAutonomous(cat, world, dt);
    } else {
      this.updateManual(cat, input, dt);
    }

    // Apply movement integration and physical collision resolution
    this.integratePhysics(cat, world, dt);
  }

  private updateAutonomous(cat: CatState, world: WorldState, dt: number): void {
    this.fsm.update(cat, world, dt);

    if (cat.behaviorState === 'wandering' && cat.targetWaypoint) {
      // Steer heading smoothly toward target waypoint
      const toTarget = subVector2D(cat.targetWaypoint, cat.position);
      const targetAngle = angleFromVector2D(toTarget);
      const angleDiff = normalizeAngleDifference(targetAngle, cat.heading);

      const maxTurnThisFrame = this.turnSpeed * dt;
      if (Math.abs(angleDiff) > maxTurnThisFrame) {
        cat.heading += Math.sign(angleDiff) * maxTurnThisFrame;
      } else {
        cat.heading = targetAngle;
      }

      // Accelerate forward
      const forwardDir = vector2DFromAngle(cat.heading);
      const targetVelocity = scaleVector2D(forwardDir, this.maxForwardSpeed);
      cat.velocity = this.accelerateTowards(cat.velocity, targetVelocity, this.acceleration, dt);
    } else if (cat.behaviorState === 'avoiding_obstacle') {
      // Move in current avoidance heading at moderate speed
      const forwardDir = vector2DFromAngle(cat.heading);
      const targetVelocity = scaleVector2D(forwardDir, this.maxForwardSpeed * 0.7);
      cat.velocity = this.accelerateTowards(cat.velocity, targetVelocity, this.acceleration, dt);
    } else {
      // Idle / Pausing: decelerate to zero
      cat.velocity = this.accelerateTowards(cat.velocity, createVector2D(0, 0), this.deceleration, dt);
    }
  }

  private updateManual(cat: CatState, input: InputCommands, dt: number): void {
    // Turning
    if (input.turnLeft) {
      cat.heading -= this.turnSpeed * dt;
    }
    if (input.turnRight) {
      cat.heading += this.turnSpeed * dt;
    }

    // Forward / Backward movement
    const forwardDir = vector2DFromAngle(cat.heading);
    let targetVelocity = createVector2D(0, 0);

    if (input.moveForward) {
      targetVelocity = scaleVector2D(forwardDir, this.maxForwardSpeed);
      cat.behaviorState = 'wandering';
    } else if (input.moveBackward) {
      targetVelocity = scaleVector2D(forwardDir, -this.maxBackwardSpeed);
      cat.behaviorState = 'wandering';
    } else {
      cat.behaviorState = 'idle';
    }

    const accel = (input.moveForward || input.moveBackward) ? this.acceleration : this.deceleration;
    cat.velocity = this.accelerateTowards(cat.velocity, targetVelocity, accel, dt);
  }

  private accelerateTowards(
    current: { x: number; z: number },
    target: { x: number; z: number },
    rate: number,
    dt: number
  ): { x: number; z: number } {
    const diff = subVector2D(target, current);
    const dist = lengthVector2D(diff);
    const maxChange = rate * dt;

    if (dist <= maxChange || dist < 1e-6) {
      return { x: target.x, z: target.z };
    }

    const dir = normalizeVector2D(diff);
    return addVector2D(current, scaleVector2D(dir, maxChange));
  }

  private integratePhysics(cat: CatState, world: WorldState, dt: number): void {
    // Tentative new position
    const displacement = scaleVector2D(cat.velocity, dt);
    let newPos = addVector2D(cat.position, displacement);

    // 1. Check & resolve obstacle collisions
    const obsResult = resolveObstacleCollisions(newPos, this.catRadius, world.obstacles);
    newPos = obsResult.position;

    if (obsResult.collided && obsResult.normal) {
      cat.velocity = calculateSlideVelocity(cat.velocity, obsResult.normal, 0.85);
    }

    // 2. Check & resolve room boundary bounds
    const boundResult = clampToRoomBounds(newPos, world.roomBounds, this.catRadius);
    newPos = boundResult.position;

    if (boundResult.collided && boundResult.normal) {
      cat.velocity = calculateSlideVelocity(cat.velocity, boundResult.normal, 0.85);
    }

    // Update cat state
    cat.position = newPos;
    cat.speed = lengthVector2D(cat.velocity);
    cat.isMoving = cat.speed > 0.04;
  }
}
