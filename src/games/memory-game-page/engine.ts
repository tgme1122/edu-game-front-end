// src/games/memory-game/engine.ts
export type Mode = "CLASSIC" | "TIME_ATTACK" | "SURVIVAL" | "DAILY";

export type Phase = "IDLE" | "SHOWING" | "PLAYING" | "LEVEL_CLEAR" | "OVER";

export type Config = {
  gridSize: number;    // 4..6
  count: number;       // how many targets
  showSeconds: number; // SHOWING time
};

export type Round = {
  level: number;
  mode: Mode;
  phase: Phase;

  config: Config;
  sequence: number[];
  revealMap: Record<number, number>; // cellIdx -> 1..count

  step: number;
  lives: number;

  score: number;
  combo: number;
  bestCombo: number;

  // timers
  showLeft: number;
  // time attack total time left
  runLeft: number; // seconds (only for TIME_ATTACK)
  // total elapsed play time (best time)
  elapsed: number;

  // feedback
  pressedGood: Record<number, true>;
  pressedBad: number | null;

  // wrong helper highlight
  expectedHighlight: number | null;
};

export type DailyInfo = { dateKey: string; seed: number };

export function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

/** Simple seeded RNG (Mulberry32) */
export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleSeeded<T>(arr: T[], rand: () => number) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Level bo‘yicha config (professional balans)
export function getConfig(level: number, mode: Mode): Config {
  // grid grow
  let gridSize = 4;
  if (level >= 5) gridSize = 5;
  if (level >= 10) gridSize = 6;

  const total = gridSize * gridSize;

  // count (yengilroq scaling: tez katta bo‘lib ketmasin)
  let count = 4 + Math.ceil(level / 2); // lv1=5, lv10=9, lv20=14
  // mode tuning
  if (mode === "SURVIVAL") count += 1;
  if (mode === "TIME_ATTACK") count = Math.max(5, count); // stable

  count = clamp(count, 4, total);

  // show time
  let showSeconds = clamp(9 - Math.floor(level / 3), 3, 9);
  if (mode === "TIME_ATTACK") showSeconds = clamp(showSeconds - 1, 2, 8);
  if (mode === "SURVIVAL") showSeconds = clamp(showSeconds - 1, 2, 8);

  return { gridSize, count, showSeconds };
}

export function buildRound(params: {
  level: number;
  mode: Mode;
  lives: number;
  score: number;
  combo: number;
  bestCombo: number;
  seed?: number;
}): Round {
  const { level, mode, lives, score, combo, bestCombo, seed } = params;

  const cfg = getConfig(level, mode);
  const total = cfg.gridSize * cfg.gridSize;

  const rand = seed != null ? rng(seed) : Math.random;

  const cells = shuffleSeeded(
    Array.from({ length: total }, (_, i) => i),
    typeof rand === "function" ? (rand as any) : Math.random
  ).slice(0, cfg.count);

  const sequence = cells; // bosish tartibi
  const revealMap: Record<number, number> = {};
  sequence.forEach((cellIdx, i) => (revealMap[cellIdx] = i + 1));

  const showLeft = cfg.showSeconds;

  const runLeft =
    mode === "TIME_ATTACK" ? 60 : 0; // 60s default
  const elapsed = 0;

  return {
    level,
    mode,
    phase: "SHOWING",
    config: cfg,
    sequence,
    revealMap,
    step: 0,
    lives,

    score,
    combo,
    bestCombo,

    showLeft,
    runLeft,
    elapsed,

    pressedGood: {},
    pressedBad: null,
    expectedHighlight: null,
  };
}

export function getDailyInfo(): DailyInfo {
  // local date key (YYYY-MM-DD)
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const dateKey = `${yyyy}-${mm}-${dd}`;

  // seed from date string
  let seed = 0;
  for (let i = 0; i < dateKey.length; i++) seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
  return { dateKey, seed };
}