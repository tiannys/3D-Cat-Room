import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CameraMode } from '../types/graphics';
import type { Vector2D } from '../types/simulation';

export class CameraManager {
  public readonly camera: THREE.PerspectiveCamera;
  public readonly controls: OrbitControls;
  private currentMode: CameraMode = 'free';

  // Target positions for smooth lerping
  private desiredTarget = new THREE.Vector3(0, 0.6, 0);
  private desiredPosition = new THREE.Vector3(0, 5.2, 7.5);
  private transitionAlpha = 1.0;
  private transitionSpeed = 3.5;

  constructor(container: HTMLElement) {
    const width = container.clientWidth || window.innerWidth || 800;
    const height = container.clientHeight || window.innerHeight || 600;

    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    this.camera.position.set(0, 5.2, 7.5);

    this.controls = new OrbitControls(this.camera, container);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 14.0;
    this.controls.minPolarAngle = Math.PI * 0.08; // ~15 deg
    this.controls.maxPolarAngle = Math.PI * 0.46; // ~83 deg
    this.controls.target.set(0, 0.6, 0);
    this.controls.update();

    // Disable orbit controls temporarily while dragging UI if necessary
  }

  public setMode(mode: CameraMode): void {
    this.currentMode = mode;
    this.transitionAlpha = 0.0;

    if (mode === 'free') {
      this.controls.enabled = true;
      this.desiredPosition.set(0, 5.2, 7.5);
      this.desiredTarget.set(0, 0.6, 0);
    } else if (mode === 'topdown') {
      this.controls.enabled = true;
      this.desiredPosition.set(0, 11.5, 0.01);
      this.desiredTarget.set(0, 0, 0);
    } else if (mode === 'follow') {
      this.controls.enabled = false;
    }
  }

  public getMode(): CameraMode {
    return this.currentMode;
  }

  public resetCamera(): void {
    this.setMode('free');
  }

  public update(catPos: Vector2D, catHeading: number, dt: number): void {
    if (this.currentMode === 'follow') {
      // Offset behind cat
      const distance = 4.2;
      const height = 2.6;
      const offsetX = -Math.sin(catHeading) * distance * 0.4;
      const offsetZ = Math.cos(catHeading) * distance * 0.4 + distance * 0.6;

      const targetX = catPos.x;
      const targetY = 0.4;
      const targetZ = catPos.z;

      const camX = catPos.x + offsetX;
      const camY = targetY + height;
      const camZ = catPos.z + offsetZ;

      const followSpeed = 4.0;
      this.controls.target.x = THREE.MathUtils.lerp(this.controls.target.x, targetX, dt * followSpeed);
      this.controls.target.y = THREE.MathUtils.lerp(this.controls.target.y, targetY, dt * followSpeed);
      this.controls.target.z = THREE.MathUtils.lerp(this.controls.target.z, targetZ, dt * followSpeed);

      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, camX, dt * followSpeed);
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, camY, dt * followSpeed);
      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, camZ, dt * followSpeed);

      this.camera.lookAt(this.controls.target);
    } else {
      if (this.transitionAlpha < 1.0) {
        this.transitionAlpha = Math.min(1.0, this.transitionAlpha + dt * this.transitionSpeed);
        const t = THREE.MathUtils.smoothstep(this.transitionAlpha, 0, 1);

        this.camera.position.lerp(this.desiredPosition, t * 0.15);
        this.controls.target.lerp(this.desiredTarget, t * 0.15);
      }
      this.controls.update();
    }
  }

  public resize(width: number, height: number): void {
    if (height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  public dispose(): void {
    this.controls.dispose();
  }
}
