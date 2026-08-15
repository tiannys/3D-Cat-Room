import * as THREE from 'three';

/**
 * Traverses a Three.js Object3D hierarchy and disposes all geometries, materials, and textures.
 */
export function disposeThreeHierarchy(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (obj.geometry) {
        obj.geometry.dispose();
      }

      if (obj.material) {
        if (Array.isArray(obj.material)) {
          for (const mat of obj.material) {
            disposeMaterial(mat);
          }
        } else {
          disposeMaterial(obj.material);
        }
      }
    }
  });

  root.clear();
}

function disposeMaterial(mat: THREE.Material): void {
  // Dispose all potential texture maps on standard materials
  const standardMat = mat as any;
  if (standardMat.map) standardMat.map.dispose();
  if (standardMat.lightMap) standardMat.lightMap.dispose();
  if (standardMat.bumpMap) standardMat.bumpMap.dispose();
  if (standardMat.normalMap) standardMat.normalMap.dispose();
  if (standardMat.specularMap) standardMat.specularMap.dispose();
  if (standardMat.roughnessMap) standardMat.roughnessMap.dispose();
  if (standardMat.metalnessMap) standardMat.metalnessMap.dispose();
  if (standardMat.alphaMap) standardMat.alphaMap.dispose();
  if (standardMat.emissiveMap) standardMat.emissiveMap.dispose();

  mat.dispose();
}
