import { describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import { disposeThreeHierarchy } from '../../src/utils/disposal';

describe('Three.js Resource Disposal Utility', () => {
  it('disposes meshes, geometries, and materials in hierarchy', () => {
    const parent = new THREE.Group();
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial();
    const mesh = new THREE.Mesh(geo, mat);
    parent.add(mesh);

    const geoSpy = vi.spyOn(geo, 'dispose');
    const matSpy = vi.spyOn(mat, 'dispose');

    disposeThreeHierarchy(parent);

    expect(geoSpy).toHaveBeenCalled();
    expect(matSpy).toHaveBeenCalled();
    expect(parent.children.length).toBe(0);
  });
});
