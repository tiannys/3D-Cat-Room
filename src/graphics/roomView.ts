import * as THREE from 'three';
import type { RoomBounds } from '../types/simulation';
import {
  generateWoodFloorTexture,
  generateWallTexture,
  generateRugTexture
} from './proceduralTextures';

export class RoomView {
  public readonly group: THREE.Group;
  private floorMesh!: THREE.Mesh;
  private rugMesh!: THREE.Mesh;

  constructor(private readonly bounds: RoomBounds) {
    this.group = new THREE.Group();
    this.buildRoom();
  }

  private buildRoom(): void {
    const width = this.bounds.maxX - this.bounds.minX; // 10m
    const depth = this.bounds.maxZ - this.bounds.minZ; // 8m
    const height = this.bounds.height; // 3.2m

    // 1. Floor
    const floorTex = generateWoodFloorTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.45,
      metalness: 0.05
    });
    const floorGeo = new THREE.PlaneGeometry(width, depth);
    this.floorMesh = new THREE.Mesh(floorGeo, floorMat);
    this.floorMesh.rotation.x = -Math.PI / 2;
    this.floorMesh.position.set(0, 0, 0);
    this.floorMesh.receiveShadow = true;
    this.group.add(this.floorMesh);

    // 2. Area Rug
    const rugTex = generateRugTexture();
    const rugMat = new THREE.MeshStandardMaterial({
      map: rugTex,
      roughness: 0.9,
      metalness: 0.0
    });
    const rugGeo = new THREE.PlaneGeometry(3.6, 2.6);
    this.rugMesh = new THREE.Mesh(rugGeo, rugMat);
    this.rugMesh.rotation.x = -Math.PI / 2;
    this.rugMesh.position.set(-2.5, 0.005, -1.2);
    this.rugMesh.receiveShadow = true;
    this.group.add(this.rugMesh);

    // 3. Wall Material
    const wallTex = generateWallTexture();
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.85,
      metalness: 0.02,
      color: 0xfcf9f5
    });

    const baseboardMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.4
    });

    // North Wall (Z = minZ)
    const northWallGeo = new THREE.PlaneGeometry(width, height);
    const northWall = new THREE.Mesh(northWallGeo, wallMat);
    northWall.position.set(0, height / 2, this.bounds.minZ);
    northWall.receiveShadow = true;
    this.group.add(northWall);

    // North Baseboard
    const northBbGeo = new THREE.BoxGeometry(width, 0.16, 0.04);
    const northBb = new THREE.Mesh(northBbGeo, baseboardMat);
    northBb.position.set(0, 0.08, this.bounds.minZ + 0.02);
    this.group.add(northBb);

    // West Wall (X = minX)
    const westWallGeo = new THREE.PlaneGeometry(depth, height);
    const westWall = new THREE.Mesh(westWallGeo, wallMat);
    westWall.rotation.y = Math.PI / 2;
    westWall.position.set(this.bounds.minX, height / 2, 0);
    westWall.receiveShadow = true;
    this.group.add(westWall);

    // West Baseboard
    const westBbGeo = new THREE.BoxGeometry(0.04, 0.16, depth);
    const westBb = new THREE.Mesh(westBbGeo, baseboardMat);
    westBb.position.set(this.bounds.minX + 0.02, 0.08, 0);
    this.group.add(westBb);

    // East Wall (X = maxX)
    const eastWallGeo = new THREE.PlaneGeometry(depth, height);
    const eastWall = new THREE.Mesh(eastWallGeo, wallMat);
    eastWall.rotation.y = -Math.PI / 2;
    eastWall.position.set(this.bounds.maxX, height / 2, 0);
    eastWall.receiveShadow = true;
    this.group.add(eastWall);

    // East Baseboard
    const eastBbGeo = new THREE.BoxGeometry(0.04, 0.16, depth);
    const eastBb = new THREE.Mesh(eastBbGeo, baseboardMat);
    eastBb.position.set(this.bounds.maxX - 0.02, 0.08, 0);
    this.group.add(eastBb);

    // South Wall with Window Frame (Z = maxZ)
    // Left South wall section
    const southSideW = 3.2;
    const southLeftGeo = new THREE.PlaneGeometry(southSideW, height);
    const southLeft = new THREE.Mesh(southLeftGeo, wallMat);
    southLeft.rotation.y = Math.PI;
    southLeft.position.set(-3.4, height / 2, this.bounds.maxZ);
    southLeft.receiveShadow = true;
    this.group.add(southLeft);

    // Right South wall section
    const southRightGeo = new THREE.PlaneGeometry(southSideW, height);
    const southRight = new THREE.Mesh(southRightGeo, wallMat);
    southRight.rotation.y = Math.PI;
    southRight.position.set(3.4, height / 2, this.bounds.maxZ);
    southRight.receiveShadow = true;
    this.group.add(southRight);

    // South Window Header & Sill walls
    const windowW = 3.6;
    const sillH = 0.8;
    const headerH = 0.6;
    const southSillGeo = new THREE.PlaneGeometry(windowW, sillH);
    const southSill = new THREE.Mesh(southSillGeo, wallMat);
    southSill.rotation.y = Math.PI;
    southSill.position.set(0, sillH / 2, this.bounds.maxZ);
    this.group.add(southSill);

    const southHeaderGeo = new THREE.PlaneGeometry(windowW, headerH);
    const southHeader = new THREE.Mesh(southHeaderGeo, wallMat);
    southHeader.rotation.y = Math.PI;
    southHeader.position.set(0, height - headerH / 2, this.bounds.maxZ);
    this.group.add(southHeader);

    // Window Frame & Glass
    this.buildWindowFrame(0, 1.7, this.bounds.maxZ - 0.02, windowW, 1.8);
  }

  private buildWindowFrame(x: number, y: number, z: number, w: number, h: number): void {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x5a3e28,
      roughness: 0.5
    });

    const frameGroup = new THREE.Group();

    // Outer border
    const borderThick = 0.08;
    const depth = 0.12;

    // Top & Bottom bars
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w, borderThick, depth), frameMat);
    topBar.position.set(0, h / 2, 0);
    frameGroup.add(topBar);

    const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, borderThick * 1.5, depth + 0.08), frameMat);
    bottomBar.position.set(0, -h / 2, 0.04);
    frameGroup.add(bottomBar);

    // Left & Right bars
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(borderThick, h, depth), frameMat);
    leftBar.position.set(-w / 2 + borderThick / 2, 0, 0);
    frameGroup.add(leftBar);

    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(borderThick, h, depth), frameMat);
    rightBar.position.set(w / 2 - borderThick / 2, 0, 0);
    frameGroup.add(rightBar);

    // Cross dividers
    const centerV = new THREE.Mesh(new THREE.BoxGeometry(borderThick * 0.6, h, depth * 0.8), frameMat);
    frameGroup.add(centerV);

    const centerH = new THREE.Mesh(new THREE.BoxGeometry(w, borderThick * 0.6, depth * 0.8), frameMat);
    frameGroup.add(centerH);

    // Soft sky gradient backdrop outside window
    const skyMat = new THREE.MeshBasicMaterial({
      color: 0xcbe4f9
    });
    const skyGeo = new THREE.PlaneGeometry(w * 1.5, h * 1.5);
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.position.set(0, 0, 0.3);
    skyMesh.rotation.y = Math.PI;
    frameGroup.add(skyMesh);

    frameGroup.position.set(x, y, z);
    this.group.add(frameGroup);
  }
}
