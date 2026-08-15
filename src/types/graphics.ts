export type CameraMode = 'free' | 'follow' | 'topdown';

export interface CameraPreset {
  id: CameraMode;
  name: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface RenderTelemetry {
  fps: number;
  drawCalls: number;
  triangles: number;
}
