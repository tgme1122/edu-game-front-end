import type { TeamId, Winner, TeamState, FrogState } from "../types";

export function computeWinner(
  teams: Record<TeamId, TeamState>,
  frogs: Record<TeamId, FrogState>
): Winner {
  const t1 = teams.team1;
  const t2 = teams.team2;

  if (t1.lives <= 0 && t2.lives > 0) return "team2";
  if (t2.lives <= 0 && t1.lives > 0) return "team1";

  if (t1.score > t2.score) return "team1";
  if (t2.score > t1.score) return "team2";

  if (frogs.team1.padIndex > frogs.team2.padIndex) return "team1";
  if (frogs.team2.padIndex > frogs.team1.padIndex) return "team2";

  if (t1.lives > t2.lives) return "team1";
  if (t2.lives > t1.lives) return "team2";

  return "draw";
}