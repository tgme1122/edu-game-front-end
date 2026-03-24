export type Side = "left" | "right";

export type Vec2 = { x: number; y: number };

export type TeamModel = {
  id: Side;
  name: string;
  hp: number;
  tankImageUrl: string;
  /**
   * Normalized (0..1) muzzle anchor inside the tank wrapper element.
   * Adjust per-asset to align the cannon tip.
   */
  muzzle: { x: number; y: number };
};

export type RoundOutcome = {
  winner: Side;
  loser: Side;
  left: { correct: boolean; timeMs: number };
  right: { correct: boolean; timeMs: number };
  reason: "faster-correct" | "only-one-correct" | "both-wrong-tiebreak";
};

export function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

