import * as THREE from 'three';
import type { ObstacleCollider } from '../types/simulation';
import { generateFabricTexture } from './proceduralTextures';

export class FurnitureView {
  public readonly group: THREE.Group;

  constructor(private readonly obstacles: readonly ObstacleCollider[]) {
    this.group = new THREE.Group();
    this.buildAllFurniture();
  }

  private buildAllFurniture(): void {
    for (const obstacle of this.obstacles) {
      switch (obstacle.id) {
        case 'sofa':
          this.buildSofa(obstacle);
          break;
        case 'coffee_table':
          this.buildCoffeeTable(obstacle);
          break;
        case 'bookshelf':
          this.buildBookshelf(obstacle);
          break;
        case 'cat_tree':
          this.buildCatTree(obstacle);
          break;
        case 'food_bowls':
          this.buildFoodBowls(obstacle);
          break;
        case 'potted_plant':
          this.buildPottedPlant(obstacle);
          break;
      }
    }
  }

  private buildSofa(obs: ObstacleCollider): void {
    const sofaGroup = new THREE.Group();
    const fabricTex = generateFabricTexture('#4a607a');
    const fabricMat = new THREE.MeshStandardMaterial({
      map: fabricTex,
      roughness: 0.8,
      metalness: 0.05
    });

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x5a3e28,
      roughness: 0.6
    });

    const cushionMat = new THREE.MeshStandardMaterial({
      map: fabricTex,
      roughness: 0.85,
      color: 0x607894
    });

    // Seat base
    const baseW = obs.size.x; // 3.0
    const baseD = obs.size.z; // 1.2
    const baseH = 0.28;

    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(baseW, baseH, baseD), fabricMat);
    baseMesh.position.set(0, 0.2 + baseH / 2, 0);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    sofaGroup.add(baseMesh);

    // Backrest
    const backH = 0.55;
    const backD = 0.28;
    const backMesh = new THREE.Mesh(
      new THREE.BoxGeometry(baseW, backH, backD),
      fabricMat
    );
    backMesh.position.set(0, 0.2 + baseH + backH / 2 - 0.05, -baseD / 2 + backD / 2);
    backMesh.castShadow = true;
    sofaGroup.add(backMesh);

    // 3 Seat Cushions
    const numCushions = 3;
    const cushionW = (baseW - 0.4) / numCushions;
    const cushionD = baseD - backD - 0.05;
    for (let i = 0; i < numCushions; i++) {
      const cx = -baseW / 2 + 0.2 + cushionW / 2 + i * cushionW;
      const cushion = new THREE.Mesh(
        new THREE.BoxGeometry(cushionW - 0.04, 0.12, cushionD),
        cushionMat
      );
      cushion.position.set(cx, 0.2 + baseH + 0.06, backD / 2 - 0.1);
      cushion.castShadow = true;
      sofaGroup.add(cushion);
    }

    // Armrests (Left & Right)
    const armW = 0.22;
    const armH = 0.42;
    const armD = baseD;

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(armW, armH, armD), fabricMat);
    leftArm.position.set(-baseW / 2 + armW / 2, 0.2 + armH / 2, 0);
    leftArm.castShadow = true;
    sofaGroup.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(armW, armH, armD), fabricMat);
    rightArm.position.set(baseW / 2 - armW / 2, 0.2 + armH / 2, 0);
    rightArm.castShadow = true;
    sofaGroup.add(rightArm);

    // 4 Wooden legs
    const legGeo = new THREE.CylinderGeometry(0.04, 0.025, 0.2, 8);
    const legPositions = [
      [-baseW / 2 + 0.15, 0.1, -baseD / 2 + 0.15],
      [baseW / 2 - 0.15, 0.1, -baseD / 2 + 0.15],
      [-baseW / 2 + 0.15, 0.1, baseD / 2 - 0.15],
      [baseW / 2 - 0.15, 0.1, baseD / 2 - 0.15]
    ];
    for (const [lx, ly, lz] of legPositions) {
      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      sofaGroup.add(leg);
    }

    sofaGroup.position.set(obs.position.x, 0, obs.position.z);
    this.group.add(sofaGroup);
  }

  private buildCoffeeTable(obs: ObstacleCollider): void {
    const tableGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x8a5a36,
      roughness: 0.45
    });

    const w = obs.size.x; // 1.8
    const d = obs.size.z; // 0.9
    const h = obs.height; // 0.45

    // Table Top
    const topGeo = new THREE.BoxGeometry(w, 0.05, d);
    const topMesh = new THREE.Mesh(topGeo, woodMat);
    topMesh.position.set(0, h - 0.025, 0);
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    tableGroup.add(topMesh);

    // Lower Shelf
    const shelfGeo = new THREE.BoxGeometry(w * 0.85, 0.03, d * 0.85);
    const shelfMesh = new THREE.Mesh(shelfGeo, woodMat);
    shelfMesh.position.set(0, h * 0.35, 0);
    shelfMesh.castShadow = true;
    tableGroup.add(shelfMesh);

    // 4 Legs
    const legGeo = new THREE.CylinderGeometry(0.035, 0.025, h, 8);
    const legX = w / 2 - 0.1;
    const legZ = d / 2 - 0.1;
    const legPositions = [
      [-legX, h / 2, -legZ],
      [legX, h / 2, -legZ],
      [-legX, h / 2, legZ],
      [legX, h / 2, legZ]
    ];

    for (const [lx, ly, lz] of legPositions) {
      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      tableGroup.add(leg);
    }

    // Decor: Ceramic Mug & Open Book
    const mugMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.08, 12), mugMat);
    mug.position.set(0.3, h + 0.04, 0.1);
    mug.castShadow = true;
    tableGroup.add(mug);

    const bookMat = new THREE.MeshStandardMaterial({ color: 0x9b4d32, roughness: 0.7 });
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.26), bookMat);
    book.position.set(-0.25, h + 0.0125, -0.05);
    book.rotation.y = 0.2;
    book.castShadow = true;
    tableGroup.add(book);

    tableGroup.position.set(obs.position.x, 0, obs.position.z);
    this.group.add(tableGroup);
  }

  private buildBookshelf(obs: ObstacleCollider): void {
    const shelfGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x6e472a,
      roughness: 0.5
    });

    const w = obs.size.x; // 2.5
    const d = obs.size.z; // 0.6
    const h = obs.height; // 2.4

    // Left & Right Side Panels
    const sideGeo = new THREE.BoxGeometry(0.05, h, d);
    const leftSide = new THREE.Mesh(sideGeo, woodMat);
    leftSide.position.set(-w / 2 + 0.025, h / 2, 0);
    leftSide.castShadow = true;
    shelfGroup.add(leftSide);

    const rightSide = new THREE.Mesh(sideGeo, woodMat);
    rightSide.position.set(w / 2 - 0.025, h / 2, 0);
    rightSide.castShadow = true;
    shelfGroup.add(rightSide);

    // Back Panel
    const backGeo = new THREE.BoxGeometry(w, h, 0.03);
    const back = new THREE.Mesh(backGeo, woodMat);
    back.position.set(0, h / 2, -d / 2 + 0.015);
    shelfGroup.add(back);

    // 5 Shelves
    const numShelves = 5;
    const shelfMatGeo = new THREE.BoxGeometry(w - 0.05, 0.04, d - 0.02);
    const bookColors = [0xb84233, 0x3d6b82, 0xd4a037, 0x4a7c59, 0x6c5b7b, 0x935116];

    for (let i = 0; i < numShelves; i++) {
      const sy = (h / (numShelves - 0.4)) * i + 0.06;
      const shelf = new THREE.Mesh(shelfMatGeo, woodMat);
      shelf.position.set(0, sy, 0.01);
      shelf.castShadow = true;
      shelfGroup.add(shelf);

      // Add stylized books on intermediate shelves
      if (i > 0 && i < numShelves - 1) {
        const numBooks = 8 + (i % 3) * 4;
        let startX = -w / 2 + 0.15;
        for (let b = 0; b < numBooks; b++) {
          const bw = 0.04 + (b % 3) * 0.015;
          const bh = 0.24 + (b % 4) * 0.04;
          const bd = d * 0.6;
          const bMat = new THREE.MeshStandardMaterial({
            color: bookColors[(i * 3 + b) % bookColors.length],
            roughness: 0.7
          });
          const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bMat);
          book.position.set(startX + bw / 2, sy + 0.02 + bh / 2, 0);
          book.castShadow = true;
          shelfGroup.add(book);
          startX += bw + 0.01;
        }
      }
    }

    shelfGroup.position.set(obs.position.x, 0, obs.position.z);
    this.group.add(shelfGroup);
  }

  private buildCatTree(obs: ObstacleCollider): void {
    const treeGroup = new THREE.Group();

    // Sisal Rope Material
    const ropeMat = new THREE.MeshStandardMaterial({
      color: 0xcdb998,
      roughness: 0.9
    });

    // Plush Carpet Material
    const plushMat = new THREE.MeshStandardMaterial({
      color: 0xe6ded1,
      roughness: 0.95
    });

    // Heavy Base
    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 1.1), plushMat);
    baseMesh.position.set(0, 0.04, 0);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    treeGroup.add(baseMesh);

    // Scratching Posts (3 poles)
    const poleGeo1 = new THREE.CylinderGeometry(0.08, 0.08, 0.7, 12);
    const pole1 = new THREE.Mesh(poleGeo1, ropeMat);
    pole1.position.set(-0.25, 0.35 + 0.04, -0.25);
    pole1.castShadow = true;
    treeGroup.add(pole1);

    const poleGeo2 = new THREE.CylinderGeometry(0.08, 0.08, 1.3, 12);
    const pole2 = new THREE.Mesh(poleGeo2, ropeMat);
    pole2.position.set(0.25, 0.65 + 0.04, 0.25);
    pole2.castShadow = true;
    treeGroup.add(pole2);

    const poleGeo3 = new THREE.CylinderGeometry(0.08, 0.08, 1.8, 12);
    const pole3 = new THREE.Mesh(poleGeo3, ropeMat);
    pole3.position.set(0, 0.9 + 0.04, 0);
    pole3.castShadow = true;
    treeGroup.add(pole3);

    // Tier 1 Platform (Low)
    const plat1 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 16), plushMat);
    plat1.position.set(-0.25, 0.74, -0.25);
    plat1.castShadow = true;
    treeGroup.add(plat1);

    // Tier 2 Platform (Mid)
    const plat2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 16), plushMat);
    plat2.position.set(0.25, 1.34, 0.25);
    plat2.castShadow = true;
    treeGroup.add(plat2);

    // Top Platform Crow's Nest
    const topPlat = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 16), plushMat);
    topPlat.position.set(0, 1.84, 0);
    topPlat.castShadow = true;
    treeGroup.add(topPlat);

    // Top rim
    const topRim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16, 1, true), plushMat);
    topRim.position.set(0, 1.9, 0);
    topRim.castShadow = true;
    treeGroup.add(topRim);

    // Hanging string toy
    const stringMat = new THREE.LineBasicMaterial({ color: 0x555555 });
    const stringGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.25, 1.3, 0.25),
      new THREE.Vector3(0.25, 1.0, 0.25)
    ]);
    const stringLine = new THREE.Line(stringGeo, stringMat);
    treeGroup.add(stringLine);

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xd9534f })
    );
    ball.position.set(0.25, 0.98, 0.25);
    ball.castShadow = true;
    treeGroup.add(ball);

    treeGroup.position.set(obs.position.x, 0, obs.position.z);
    this.group.add(treeGroup);
  }

  private buildFoodBowls(obs: ObstacleCollider): void {
    const bowlGroup = new THREE.Group();
    const trayMat = new THREE.MeshStandardMaterial({ color: 0x3d3d3d, roughness: 0.8 });
    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const foodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9 });
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x6ba4b8,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.85
    });

    // Silicone Mat
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.015, 0.38), trayMat);
    tray.position.set(0, 0.008, 0);
    tray.receiveShadow = true;
    bowlGroup.add(tray);

    // Food Bowl (Left)
    const bowl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.08, 16), ceramicMat);
    bowl1.position.set(-0.16, 0.04, 0);
    bowl1.castShadow = true;
    bowlGroup.add(bowl1);

    const kibble = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 12), foodMat);
    kibble.position.set(-0.16, 0.065, 0);
    bowlGroup.add(kibble);

    // Water Bowl (Right)
    const bowl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.08, 16), ceramicMat);
    bowl2.position.set(0.16, 0.04, 0);
    bowl2.castShadow = true;
    bowlGroup.add(bowl2);

    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.01, 12), waterMat);
    water.position.set(0.16, 0.065, 0);
    bowlGroup.add(water);

    bowlGroup.position.set(obs.position.x, 0, obs.position.z);
    this.group.add(bowlGroup);
  }

  private buildPottedPlant(obs: ObstacleCollider): void {
    const plantGroup = new THREE.Group();
    const potMat = new THREE.MeshStandardMaterial({ color: 0xba6849, roughness: 0.6 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.95 });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x2e7d32,
      roughness: 0.5,
      side: THREE.DoubleSide
    });

    // Terracotta Pot
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.55, 16), potMat);
    pot.position.set(0, 0.275, 0);
    pot.castShadow = true;
    pot.receiveShadow = true;
    plantGroup.add(pot);

    // Pot Rim
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 16), potMat);
    rim.position.set(0, 0.52, 0);
    rim.castShadow = true;
    plantGroup.add(rim);

    // Soil
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16), soilMat);
    soil.position.set(0, 0.5, 0);
    plantGroup.add(soil);

    // Stylized Monstera Leaves (8 angled curved planes)
    const numLeaves = 7;
    for (let i = 0; i < numLeaves; i++) {
      const leafAngle = (i / numLeaves) * Math.PI * 2 + (i % 2) * 0.3;
      const leafH = 0.55 + (i % 3) * 0.15;
      const leafGeo = new THREE.PlaneGeometry(0.24, leafH);

      const leafMesh = new THREE.Mesh(leafGeo, leafMat);
      leafMesh.position.set(
        Math.cos(leafAngle) * 0.18,
        0.55 + leafH * 0.45,
        Math.sin(leafAngle) * 0.18
      );
      leafMesh.rotation.y = leafAngle;
      leafMesh.rotation.x = 0.35 + (i % 3) * 0.15;
      leafMesh.castShadow = true;
      plantGroup.add(leafMesh);
    }

    plantGroup.position.set(obs.position.x, 0, obs.position.z);
    this.group.add(plantGroup);
  }
}
