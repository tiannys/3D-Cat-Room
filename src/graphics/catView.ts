import * as THREE from 'three';
import type { CatState } from '../types/simulation';
import { normalizeAngleDifference } from '../math/vector2d';

export class CatView {
  public readonly group: THREE.Group;

  // Visual sub-mesh references
  private bodyGroup: THREE.Group;
  private torsoMesh!: THREE.Mesh;
  private headGroup!: THREE.Group;
  private leftEye!: THREE.Mesh;
  private rightEye!: THREE.Mesh;
  private tailSegments: THREE.Group[] = [];

  // Leg hierarchy pivots
  private legFL!: THREE.Group;
  private legFR!: THREE.Group;
  private legBL!: THREE.Group;
  private legBR!: THREE.Group;

  // Animation state clocks
  private walkCyclePhase = 0;
  private idleClock = 0;
  private blinkTimer = 3.0;
  private isBlinking = false;
  private blinkDuration = 0.12;
  private currentRoll = 0;
  private prevHeading = 0;

  constructor() {
    this.group = new THREE.Group();
    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);

    this.buildCatHierarchy();
  }

  private buildCatHierarchy(): void {
    // Materials
    const furOrangeMat = new THREE.MeshStandardMaterial({
      color: 0xe0782f,
      roughness: 0.7,
      metalness: 0.05
    });

    const furWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xfffcf5,
      roughness: 0.75,
      metalness: 0.05
    });

    const pinkMat = new THREE.MeshStandardMaterial({
      color: 0xf5a4b8,
      roughness: 0.5
    });

    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x228b22,
      roughness: 0.1,
      metalness: 0.1
    });

    const pupilMat = new THREE.MeshBasicMaterial({
      color: 0x111111
    });

    const whiskerMat = new THREE.LineBasicMaterial({
      color: 0xffffff
    });

    // 1. Torso
    const torsoGeo = new THREE.BoxGeometry(0.24, 0.22, 0.44);
    this.torsoMesh = new THREE.Mesh(torsoGeo, furOrangeMat);
    this.torsoMesh.position.set(0, 0.28, 0);
    this.torsoMesh.castShadow = true;
    this.torsoMesh.receiveShadow = true;
    this.bodyGroup.add(this.torsoMesh);

    // White Chest / Belly Bib
    const bellyGeo = new THREE.BoxGeometry(0.22, 0.18, 0.36);
    const bellyMesh = new THREE.Mesh(bellyGeo, furWhiteMat);
    bellyMesh.position.set(0, 0.25, 0.02);
    bellyMesh.castShadow = true;
    this.bodyGroup.add(bellyMesh);

    // 2. Head Group
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.36, 0.22); // Front top of torso

    const headGeo = new THREE.BoxGeometry(0.22, 0.19, 0.2);
    const headMesh = new THREE.Mesh(headGeo, furOrangeMat);
    headMesh.castShadow = true;
    this.headGroup.add(headMesh);

    // White Muzzle / Cheeks
    const muzzleGeo = new THREE.BoxGeometry(0.16, 0.09, 0.08);
    const muzzleMesh = new THREE.Mesh(muzzleGeo, furWhiteMat);
    muzzleMesh.position.set(0, -0.04, 0.11);
    muzzleMesh.castShadow = true;
    this.headGroup.add(muzzleMesh);

    // Pink Nose
    const noseGeo = new THREE.BoxGeometry(0.04, 0.03, 0.02);
    const noseMesh = new THREE.Mesh(noseGeo, pinkMat);
    noseMesh.position.set(0, -0.01, 0.155);
    this.headGroup.add(noseMesh);

    // Ears (Left & Right triangular pyramids)
    const earGeo = new THREE.ConeGeometry(0.055, 0.09, 4);
    const innerEarGeo = new THREE.ConeGeometry(0.04, 0.07, 4);

    const leftEar = new THREE.Mesh(earGeo, furOrangeMat);
    leftEar.position.set(-0.07, 0.12, 0.01);
    leftEar.rotation.z = 0.2;
    leftEar.castShadow = true;
    this.headGroup.add(leftEar);

    const leftEarInner = new THREE.Mesh(innerEarGeo, pinkMat);
    leftEarInner.position.set(-0.07, 0.12, 0.02);
    leftEarInner.rotation.z = 0.2;
    this.headGroup.add(leftEarInner);

    const rightEar = new THREE.Mesh(earGeo, furOrangeMat);
    rightEar.position.set(0.07, 0.12, 0.01);
    rightEar.rotation.z = -0.2;
    rightEar.castShadow = true;
    this.headGroup.add(rightEar);

    const rightEarInner = new THREE.Mesh(innerEarGeo, pinkMat);
    rightEarInner.position.set(0.07, 0.12, 0.02);
    rightEarInner.rotation.z = -0.2;
    this.headGroup.add(rightEarInner);

    // Eyes (Spheres with pupils)
    const eyeGeo = new THREE.SphereGeometry(0.032, 12, 12);
    const pupilGeo = new THREE.SphereGeometry(0.018, 8, 8);

    this.leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    this.leftEye.position.set(-0.06, 0.02, 0.09);
    const leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
    leftPupil.position.set(0, 0, 0.02);
    this.leftEye.add(leftPupil);
    this.headGroup.add(this.leftEye);

    this.rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    this.rightEye.position.set(0.06, 0.02, 0.09);
    const rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
    rightPupil.position.set(0, 0, 0.02);
    this.rightEye.add(rightPupil);
    this.headGroup.add(this.rightEye);

    // Whiskers (3 on left, 3 on right)
    const whiskerOffsets = [-0.02, 0, 0.02];
    for (let w = 0; w < 3; w++) {
      const wy = -0.04 + whiskerOffsets[w];

      const leftWGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-0.08, wy, 0.12),
        new THREE.Vector3(-0.2, wy + whiskerOffsets[w] * 0.5, 0.1)
      ]);
      this.headGroup.add(new THREE.Line(leftWGeo, whiskerMat));

      const rightWGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0.08, wy, 0.12),
        new THREE.Vector3(0.2, wy + whiskerOffsets[w] * 0.5, 0.1)
      ]);
      this.headGroup.add(new THREE.Line(rightWGeo, whiskerMat));
    }

    this.bodyGroup.add(this.headGroup);

    // 3. Four Articulated Legs
    this.legFL = this.createLeg(furOrangeMat, furWhiteMat);
    this.legFL.position.set(-0.09, 0.22, 0.14);
    this.bodyGroup.add(this.legFL);

    this.legFR = this.createLeg(furOrangeMat, furWhiteMat);
    this.legFR.position.set(0.09, 0.22, 0.14);
    this.bodyGroup.add(this.legFR);

    this.legBL = this.createLeg(furOrangeMat, furWhiteMat);
    this.legBL.position.set(-0.09, 0.22, -0.14);
    this.bodyGroup.add(this.legBL);

    this.legBR = this.createLeg(furOrangeMat, furWhiteMat);
    this.legBR.position.set(0.09, 0.22, -0.14);
    this.bodyGroup.add(this.legBR);

    // 4. Tail Hierarchy (4 segment chain)
    let parentTail: THREE.Object3D = this.bodyGroup;
    const tailSegLen = 0.09;
    const numTailSegs = 4;

    for (let t = 0; t < numTailSegs; t++) {
      const segGroup = new THREE.Group();
      if (t === 0) {
        segGroup.position.set(0, 0.28, -0.22); // Base at rear of torso
        segGroup.rotation.x = 0.6; // Upward angle
      } else {
        segGroup.position.set(0, 0, -tailSegLen);
      }

      const segRadius = 0.035 - t * 0.005;
      const segGeo = new THREE.CylinderGeometry(segRadius * 0.85, segRadius, tailSegLen, 8);
      const segMesh = new THREE.Mesh(segGeo, t === numTailSegs - 1 ? furWhiteMat : furOrangeMat);
      segMesh.rotation.x = Math.PI / 2;
      segMesh.position.set(0, 0, -tailSegLen / 2);
      segMesh.castShadow = true;
      segGroup.add(segMesh);

      parentTail.add(segGroup);
      this.tailSegments.push(segGroup);
      parentTail = segGroup;
    }
  }

  private createLeg(mainMat: THREE.Material, sockMat: THREE.Material): THREE.Group {
    const legPivot = new THREE.Group();

    // Upper thigh
    const thighGeo = new THREE.CylinderGeometry(0.035, 0.03, 0.12, 8);
    const thigh = new THREE.Mesh(thighGeo, mainMat);
    thigh.position.set(0, -0.06, 0);
    thigh.castShadow = true;
    legPivot.add(thigh);

    // Lower white sock paw
    const pawGeo = new THREE.BoxGeometry(0.055, 0.05, 0.07);
    const paw = new THREE.Mesh(pawGeo, sockMat);
    paw.position.set(0, -0.13, 0.015);
    paw.castShadow = true;
    legPivot.add(paw);

    return legPivot;
  }

  /**
   * Updates cat procedural animations and visual transforms matching the simulation state.
   */
  public update(catState: CatState, dt: number): void {
    // 1. World Transform & Heading
    this.group.position.set(catState.position.x, 0, catState.position.z);
    this.group.rotation.y = catState.heading;

    // Turn Banking Roll calculation
    const headingDelta = normalizeAngleDifference(catState.heading, this.prevHeading);
    this.prevHeading = catState.heading;
    const targetRoll = Math.max(-0.25, Math.min(0.25, -headingDelta * 2.5));
    this.currentRoll = THREE.MathUtils.lerp(this.currentRoll, targetRoll, dt * 8.0);
    this.bodyGroup.rotation.z = this.currentRoll;

    const speed = catState.speed;
    const isMoving = speed > 0.05;

    // 2. Locomotion Walk Cycle
    if (isMoving) {
      const strideFreq = Math.max(2.0, speed * 6.5);
      this.walkCyclePhase += dt * strideFreq * Math.PI * 2;

      const legSwingAngle = 0.55;
      const sinPhase = Math.sin(this.walkCyclePhase);

      // Quadruped diagonal gait: (FL + BR) opposite to (FR + BL)
      this.legFL.rotation.x = sinPhase * legSwingAngle;
      this.legBR.rotation.x = sinPhase * legSwingAngle;
      this.legFR.rotation.x = -sinPhase * legSwingAngle;
      this.legBL.rotation.x = -sinPhase * legSwingAngle;

      // Vertical body bobbing
      this.bodyGroup.position.y = Math.abs(sinPhase) * 0.02;

      // Tail trailing
      this.tailSegments[0].rotation.x = 0.4 + Math.sin(this.walkCyclePhase * 0.5) * 0.1;
      this.tailSegments[0].rotation.y = Math.sin(this.walkCyclePhase) * 0.2;
      for (let i = 1; i < this.tailSegments.length; i++) {
        this.tailSegments[i].rotation.y = Math.sin(this.walkCyclePhase - i * 0.4) * 0.15;
      }

      // Head forward focus
      this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, 0, dt * 5);
      this.headGroup.rotation.x = THREE.MathUtils.lerp(this.headGroup.rotation.x, -0.05, dt * 5);
    } else {
      // 3. Idle / Pausing Animations
      this.idleClock += dt;

      // Reset legs smoothly
      const resetSpeed = dt * 10;
      this.legFL.rotation.x = THREE.MathUtils.lerp(this.legFL.rotation.x, 0, resetSpeed);
      this.legFR.rotation.x = THREE.MathUtils.lerp(this.legFR.rotation.x, 0, resetSpeed);
      this.legBL.rotation.x = THREE.MathUtils.lerp(this.legBL.rotation.x, 0, resetSpeed);
      this.legBR.rotation.x = THREE.MathUtils.lerp(this.legBR.rotation.x, 0, resetSpeed);

      // Subtle breathing motion
      this.bodyGroup.position.y = Math.sin(this.idleClock * 2.2) * 0.008;

      // Tail swish
      const tailWave = Math.sin(this.idleClock * 1.8);
      this.tailSegments[0].rotation.x = 0.5 + Math.sin(this.idleClock * 1.2) * 0.08;
      this.tailSegments[0].rotation.y = tailWave * 0.35;
      for (let i = 1; i < this.tailSegments.length; i++) {
        this.tailSegments[i].rotation.y = Math.sin(this.idleClock * 1.8 - i * 0.5) * 0.25;
      }

      // Looking around in idle / pausing
      if (catState.behaviorState === 'pausing' || catState.behaviorState === 'idle') {
        const lookTargetY = Math.sin(this.idleClock * 0.8) * 0.3;
        const lookTargetX = Math.cos(this.idleClock * 0.6) * 0.1;
        this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, lookTargetY, dt * 2.5);
        this.headGroup.rotation.x = THREE.MathUtils.lerp(this.headGroup.rotation.x, lookTargetX, dt * 2.5);
      }
    }

    // 4. Eye Blinking
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.isBlinking = true;
      this.blinkTimer = 2.5 + Math.random() * 4.0;
    }

    if (this.isBlinking) {
      this.leftEye.scale.y = 0.1;
      this.rightEye.scale.y = 0.1;
      if (this.blinkTimer < (2.5 + Math.random() * 4.0) - this.blinkDuration) {
        this.isBlinking = false;
        this.leftEye.scale.y = 1.0;
        this.rightEye.scale.y = 1.0;
      }
    } else {
      this.leftEye.scale.y = 1.0;
      this.rightEye.scale.y = 1.0;
    }
  }
}
