import * as THREE from 'three';
import type { CameraMode } from '../types/graphics';
import type { WorldState } from '../types/simulation';
import { GraphicsRenderer, isWebGLAvailable } from './renderer';
import { CameraManager } from './camera';
import { LightingManager } from './lighting';
import { RoomView } from './roomView';
import { FurnitureView } from './furnitureView';
import { CatView } from './catView';

export interface SceneManagerOptions {
  container: HTMLElement;
  worldState: WorldState;
  onWebGLError?: (message: string) => void;
}

export class SceneManager {
  public readonly scene: THREE.Scene;
  public readonly renderer: GraphicsRenderer;
  public readonly cameraManager: CameraManager;
  public readonly lighting: LightingManager;
  public readonly roomView: RoomView;
  public readonly furnitureView: FurnitureView;
  public readonly catView: CatView;

  constructor(options: SceneManagerOptions) {
    if (!isWebGLAvailable()) {
      options.onWebGLError?.('WebGL is not supported or is disabled in your browser.');
    }

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf0eae1);

    // Renderer
    this.renderer = new GraphicsRenderer({
      container: options.container,
      onContextLost: () => {
        options.onWebGLError?.('WebGL rendering context was lost.');
      }
    });

    // Camera
    this.cameraManager = new CameraManager(this.renderer.getDomElement());

    // Lighting
    this.lighting = new LightingManager();
    this.lighting.addToScene(this.scene);

    // Room architecture
    this.roomView = new RoomView(options.worldState.roomBounds);
    this.scene.add(this.roomView.group);

    // Furniture
    this.furnitureView = new FurnitureView(options.worldState.obstacles);
    this.scene.add(this.furnitureView.group);

    // Cat entity
    this.catView = new CatView();
    this.scene.add(this.catView.group);
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraManager.setMode(mode);
  }

  public getCameraMode(): CameraMode {
    return this.cameraManager.getMode();
  }

  public resetCamera(): void {
    this.cameraManager.resetCamera();
  }

  public update(worldState: WorldState, dt: number): void {
    this.catView.update(worldState.cat, dt);
    this.cameraManager.update(worldState.cat.position, worldState.cat.heading, dt);
    this.renderer.render(this.scene, this.cameraManager.camera);
  }

  public getRenderTelemetry(): { fps: number; drawCalls: number; triangles: number } {
    const stats = this.renderer.getRenderStats();
    return {
      fps: 60, // calculated by telemetry view
      drawCalls: stats.drawCalls,
      triangles: stats.triangles
    };
  }

  public resize(width: number, height: number): void {
    this.renderer.setSize(width, height);
    this.cameraManager.resize(width, height);
  }

  public dispose(): void {
    this.lighting.dispose();
    this.cameraManager.dispose();
    this.renderer.dispose();
    this.scene.clear();
  }
}
