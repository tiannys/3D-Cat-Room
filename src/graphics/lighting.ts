import * as THREE from 'three';

export class LightingManager {
  public readonly ambientLight: THREE.AmbientLight;
  public readonly sunLight: THREE.DirectionalLight;
  public readonly hemiLight: THREE.HemisphereLight;
  public readonly roomPointLight: THREE.PointLight;
  public readonly lightGroup: THREE.Group;

  constructor() {
    this.lightGroup = new THREE.Group();

    // 1. Ambient lighting for soft ambient occlusion
    this.ambientLight = new THREE.AmbientLight(0xffeedd, 0.45);
    this.lightGroup.add(this.ambientLight);

    // 2. Hemisphere light for sky and floor bounce
    this.hemiLight = new THREE.HemisphereLight(0xfff8f0, 0x5a4634, 0.4);
    this.lightGroup.add(this.hemiLight);

    // 3. Directional sun light streaming through window
    this.sunLight = new THREE.DirectionalLight(0xfffaed, 1.35);
    this.sunLight.position.set(4.0, 8.0, 7.0);
    this.sunLight.castShadow = true;

    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 22;
    this.sunLight.shadow.camera.left = -6.5;
    this.sunLight.shadow.camera.right = 6.5;
    this.sunLight.shadow.camera.top = 6.5;
    this.sunLight.shadow.camera.bottom = -6.5;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.radius = 2.0;

    this.lightGroup.add(this.sunLight);

    // 4. Subtle warm interior pendant/ceiling glow
    this.roomPointLight = new THREE.PointLight(0xffecd2, 0.6, 12, 1.2);
    this.roomPointLight.position.set(0, 2.8, 0);
    this.lightGroup.add(this.roomPointLight);
  }

  public addToScene(scene: THREE.Scene): void {
    scene.add(this.lightGroup);
  }

  public dispose(): void {
    this.lightGroup.clear();
  }
}
