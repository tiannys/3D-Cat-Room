import { describe, it, expect } from 'vitest';
import { calculateSlideVelocity } from '../../src/physics/sliding';

describe('Sliding Vector Resolution', () => {
  it('allows unobstructed velocity when moving away from surface', () => {
    const vel = { x: 1.0, z: 0 };
    const normal = { x: 1.0, z: 0 }; // Wall faces right (+X), velocity moves right (+X)
    const slide = calculateSlideVelocity(vel, normal, 1.0);
    expect(slide.x).toBeCloseTo(1.0);
    expect(slide.z).toBeCloseTo(0);
  });

  it('slides along vertical wall when moving diagonally into it', () => {
    // Velocity moving into right wall (X=1, Z=1), wall normal is pointing left (-1, 0)
    const vel = { x: 1.0, z: 1.0 };
    const normal = { x: -1.0, z: 0 };
    const slide = calculateSlideVelocity(vel, normal, 1.0);

    expect(slide.x).toBeCloseTo(0);
    expect(slide.z).toBeCloseTo(1.0);
  });

  it('slides along horizontal wall when moving diagonally into it', () => {
    // Velocity moving down-right (X=1, Z=1), bottom wall normal pointing up (0, -1)
    const vel = { x: 1.0, z: 1.0 };
    const normal = { x: 0, z: -1.0 };
    const slide = calculateSlideVelocity(vel, normal, 1.0);

    expect(slide.x).toBeCloseTo(1.0);
    expect(slide.z).toBeCloseTo(0);
  });

  it('applies friction scaling to sliding component', () => {
    const vel = { x: 1.0, z: 1.0 };
    const normal = { x: -1.0, z: 0 };
    const slide = calculateSlideVelocity(vel, normal, 0.8);

    expect(slide.x).toBeCloseTo(0);
    expect(slide.z).toBeCloseTo(0.8);
  });

  it('completely stops velocity directly head-on into wall with normal (1,0)', () => {
    const vel = { x: -1.0, z: 0 };
    const normal = { x: 1.0, z: 0 };
    const slide = calculateSlideVelocity(vel, normal, 1.0);

    expect(slide.x).toBeCloseTo(0);
    expect(slide.z).toBeCloseTo(0);
  });
});
