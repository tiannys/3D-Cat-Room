export type ControlMode = 'autonomous' | 'manual';

export type CatBehaviorState = 
  | 'idle' 
  | 'wandering' 
  | 'turning' 
  | 'pausing' 
  | 'avoiding_obstacle';

export interface Vector2D {
  x: number;
  z: number;
}

export interface CatState {
  position: Vector2D;
  heading: number; // In radians (0 = +Z)
  velocity: Vector2D;
  speed: number;
  behaviorState: CatBehaviorState;
  stateTimer: number; // Seconds remaining in current FSM state
  targetWaypoint: Vector2D | null;
  isMoving: boolean;
}

export interface ObstacleCollider {
  id: string;
  name: string;
  type: 'box' | 'cylinder';
  position: Vector2D; // Center position (x, z)
  size: Vector2D; // width (x) and depth (z) for box; radius in x for cylinder
  height: number;
}

export interface RoomBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

export interface WorldState {
  roomBounds: RoomBounds;
  obstacles: ObstacleCollider[];
  cat: CatState;
  controlMode: ControlMode;
  simTime: number;
  tickCount: number;
}
