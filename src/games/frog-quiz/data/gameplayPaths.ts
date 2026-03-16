import type { TeamId, Vec2 } from "../types";

export const GAMEPLAY_PATHS: Record<TeamId, Vec2[]> = {
  team1: [
    { x: 28, y: 78 },
    { x: 31, y: 66 },
    { x: 36, y: 54 },
    { x: 41, y: 42 },
    { x: 46, y: 29 },
    { x: 49, y: 18 },
  ],
  team2: [
    { x: 72, y: 78 },
    { x: 69, y: 66 },
    { x: 64, y: 54 },
    { x: 59, y: 42 },
    { x: 54, y: 29 },
    { x: 51, y: 18 },
  ],
};

export const FINALE_PATHS: Record<TeamId, Vec2[]> = {
  team1: [
    { x: 49, y: 18 },
    { x: 46, y: 11 },
  ],
  team2: [
    { x: 51, y: 18 },
    { x: 54, y: 11 },
  ],
};

export const DECORATIVE_LANES = [
  { id: "lane-1", baseX: 18, amplitude: 28, duration: 20 },
  { id: "lane-2", baseX: 38, amplitude: 24, duration: 18 },
  { id: "lane-3", baseX: 62, amplitude: 24, duration: 19 },
  { id: "lane-4", baseX: 82, amplitude: 28, duration: 21 },
];