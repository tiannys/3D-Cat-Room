import type { ObstacleCollider, RoomBounds, Vector2D } from '../types/simulation';

export const DEFAULT_ROOM_BOUNDS: RoomBounds = {
  minX: -5.0,
  maxX: 5.0,
  minZ: -4.0,
  maxZ: 4.0,
  height: 3.2
};

export const DEFAULT_CAT_SPAWN: Vector2D = {
  x: 0.0,
  z: 1.5
};

export const ROOM_OBSTACLES: ObstacleCollider[] = [
  {
    id: 'sofa',
    name: 'Living Room Sofa',
    type: 'box',
    position: { x: -2.5, z: -2.4 },
    size: { x: 3.0, z: 1.2 },
    height: 0.85
  },
  {
    id: 'coffee_table',
    name: 'Coffee Table',
    type: 'box',
    position: { x: -2.5, z: -0.6 },
    size: { x: 1.8, z: 0.9 },
    height: 0.45
  },
  {
    id: 'bookshelf',
    name: 'Wall Bookshelf',
    type: 'box',
    position: { x: 2.2, z: -3.5 },
    size: { x: 2.5, z: 0.6 },
    height: 2.4
  },
  {
    id: 'cat_tree',
    name: 'Multi-Tier Cat Tree',
    type: 'cylinder',
    position: { x: 3.4, z: 2.4 },
    size: { x: 0.65, z: 0.65 },
    height: 1.9
  },
  {
    id: 'food_bowls',
    name: 'Food & Water Dishes',
    type: 'box',
    position: { x: 4.0, z: -2.4 },
    size: { x: 0.7, z: 0.45 },
    height: 0.15
  },
  {
    id: 'potted_plant',
    name: 'Potted Monstera Plant',
    type: 'cylinder',
    position: { x: -4.0, z: 2.8 },
    size: { x: 0.5, z: 0.5 },
    height: 1.3
  }
];
