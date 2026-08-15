import type { CatBehaviorState, ControlMode, WorldState } from './simulation';
import type { CameraMode } from './graphics';

export interface DomainEvents {
  modeChanged: { mode: ControlMode };
  behaviorStateChanged: { state: CatBehaviorState; oldState: CatBehaviorState };
  cameraModeChanged: { mode: CameraMode };
  catReset: { position: { x: number; z: number } };
  webglError: { message: string; fatal: boolean };
  simulationTick: { worldState: WorldState };
  telemetryUpdate: { fps: number; simTime: number; tickCount: number };
}
