import type { TeamId, Vec2 } from "../types";

export const OPTION_PADS: Vec2[] = [
  { x: 28, y: 46 },
  { x: 50, y: 30 },
  { x: 72, y: 46 },
  { x: 50, y: 66 },
];

export const TEAM_PATHS: Record<TeamId, Vec2[]> = {
  team1: [
    { x: 31, y: 80 },
    { x: 35, y: 69 },
    { x: 39, y: 57 },
    { x: 44, y: 45 },
    { x: 48, y: 33 },
  ],
  team2: [
    { x: 69, y: 80 },
    { x: 65, y: 69 },
    { x: 61, y: 57 },
    { x: 56, y: 45 },
    { x: 52, y: 33 },
  ],
};

export const FINALE_PATHS: Record<TeamId, Vec2[]> = {
  team1: [
    { x: 48, y: 24 },
    { x: 44, y: 13 },
  ],
  team2: [
    { x: 52, y: 24 },
    { x: 56, y: 13 },
  ],
};

export const DECORATIVE_PADS = [
  { x: 12, y: 37, size: 240, rotate: -16, opacity: 0.95 },
  { x: 24, y: 16, size: 260, rotate: 8, opacity: 0.9 },
  { x: 76, y: 16, size: 270, rotate: -8, opacity: 0.92 },
  { x: 89, y: 39, size: 250, rotate: 14, opacity: 0.95 },
  { x: 18, y: 72, size: 190, rotate: -10, opacity: 0.65 },
  { x: 82, y: 73, size: 180, rotate: 12, opacity: 0.62 },
];

export const OPTION_LABELS = ["A", "B", "C", "D"];