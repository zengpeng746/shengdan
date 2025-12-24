export enum ShapeType {
  TREE = 'TREE',
  EXPLOSION = 'EXPLOSION',
  HEART = 'HEART',
  TEXT = 'TEXT'
}

export enum GestureType {
  NONE = 'NONE',
  OPEN_HAND = 'OPEN_HAND',
  HEART_PINCH = 'HEART_PINCH',
  FOUR_FINGERS = 'FOUR_FINGERS'
}

export interface ParticleData {
  positions: Float32Array;
  colors: Float32Array;
}
