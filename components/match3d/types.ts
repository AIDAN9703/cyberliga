// Shared mutable refs passed through the 3D scene (read every frame).
export interface BallPos {
  x: number;
  z: number;
}

export interface Clock {
  minute: number;
  playing: boolean;
  /** decays from 1 → 0 during a goal celebration */
  celebrate: number;
  celebrateSide: "home" | "away" | null;
}
