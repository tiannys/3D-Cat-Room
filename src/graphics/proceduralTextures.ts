import * as THREE from 'three';

/**
 * Procedurally generates a warm oak hardwood plank floor texture using an HTML5 Canvas.
 */
export function generateWoodFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base warm wood tone
  ctx.fillStyle = '#b88656';
  ctx.fillRect(0, 0, 512, 512);

  const numPlanks = 8;
  const plankHeight = 512 / numPlanks;

  for (let i = 0; i < numPlanks; i++) {
    const y = i * plankHeight;
    // Vary plank tone
    const hueShift = (Math.sin(i * 1.7) * 8);
    const lightShift = (Math.cos(i * 2.3) * 6);
    ctx.fillStyle = `hsl(${32 + hueShift}, ${48}%, ${53 + lightShift}%)`;
    ctx.fillRect(0, y, 512, plankHeight - 2);

    // Subtle grain streaks
    ctx.fillStyle = 'rgba(75, 45, 20, 0.08)';
    for (let g = 0; g < 14; g++) {
      const gy = y + Math.random() * (plankHeight - 4);
      const gw = 100 + Math.random() * 300;
      const gx = Math.random() * 512;
      ctx.fillRect(gx, gy, gw, 1.5);
    }

    // Vertical plank joins
    ctx.fillStyle = '#6b4728';
    const numJoins = 2;
    for (let j = 0; j < numJoins; j++) {
      const jx = ((i * 180 + j * 240) % 500) + 6;
      ctx.fillRect(jx, y, 2, plankHeight);
    }

    // Plank seam
    ctx.fillStyle = '#5c3a1d';
    ctx.fillRect(0, y + plankHeight - 2, 512, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedurally generates a woven boho area rug pattern.
 */
export function generateRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm cream base
  ctx.fillStyle = '#ede4d3';
  ctx.fillRect(0, 0, 512, 512);

  // Border band
  ctx.strokeStyle = '#a67252';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 476, 476);

  ctx.strokeStyle = '#c49a7a';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, 440, 440);

  // Geometric diamonds in center
  ctx.fillStyle = '#b8815f';
  const cx = 256;
  const cy = 256;
  const numDiamonds = 3;

  for (let d = 0; d < numDiamonds; d++) {
    const size = 60 + d * 55;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx + size, cy);
    ctx.lineTo(cx, cy + size);
    ctx.lineTo(cx - size, cy);
    ctx.closePath();
    ctx.strokeStyle = d % 2 === 0 ? '#9c6644' : '#c99a77';
    ctx.lineWidth = 8;
    ctx.stroke();
  }

  // Woven micro-texture lines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
  for (let y = 0; y < 512; y += 4) {
    ctx.fillRect(0, y, 512, 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates plaster wall texture with subtle warmth.
 */
export function generateWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f6f3ee';
  ctx.fillRect(0, 0, 256, 256);

  // Stipple noise
  for (let i = 0; i < 2000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const radius = 0.5 + Math.random() * 1.2;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0, 0, 0, 0.015)' : 'rgba(255, 255, 255, 0.04)';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates woven fabric texture for upholstered furniture.
 */
export function generateFabricTexture(baseColor = '#5b6e7a'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  for (let x = 0; x < 128; x += 4) {
    ctx.fillRect(x, 0, 2, 128);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.07)';
  for (let y = 0; y < 128; y += 4) {
    ctx.fillRect(0, y, 128, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
