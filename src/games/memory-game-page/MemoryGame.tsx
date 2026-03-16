import { useEffect,  useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./MemoryGame.css";

import type { Mode, Round } from "./engine";
import { buildRound, getDailyInfo } from "./engine";

type RecordPack = {
  // mode bo‘yicha rekordlar
  bestScore: Partial<Record<Mode, number>>;
  bestLevel: Partial<Record<Mode, number>>;
  bestTime: Partial<Record<Mode, number>>; // seconds (smaller = better)
  bestCombo: Partial<Record<Mode, number>>;
};

type HistoryItem = {
  at: number;
  mode: Mode;
  score: number;
  level: number;
  elapsed: number;
};

const RECORD_KEY = "mg_records_v2";
const HISTORY_KEY = "mg_history_v2";

function loadRecords(): RecordPack {
  try {
    const raw = localStorage.getItem(RECORD_KEY);
    if (!raw) return { bestScore: {}, bestLevel: {}, bestTime: {}, bestCombo: {} };
    const p = JSON.parse(raw);
    return {
      bestScore: p.bestScore ?? {},
      bestLevel: p.bestLevel ?? {},
      bestTime: p.bestTime ?? {},
      bestCombo: p.bestCombo ?? {},
    };
  } catch {
    return { bestScore: {}, bestLevel: {}, bestTime: {}, bestCombo: {} };
  }
}

function saveRecords(p: RecordPack) {
  localStorage.setItem(RECORD_KEY, JSON.stringify(p));
}

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.slice(0, 50) : [];
  } catch {
    return [];
  }
}

function saveHistory(list: HistoryItem[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 10)));
}

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, "0")}` : `${s}s`;
}

function modeLabel(m: Mode) {
  if (m === "CLASSIC") return "Classic";
  if (m === "TIME_ATTACK") return "Time Attack";
  if (m === "SURVIVAL") return "Survival";
  return "Daily";
}

function nowMs() {
  return Date.now();
}

function GameOverModal(props: {
  open: boolean;
  round: Round | null;
  records: RecordPack;
  onRestart: () => void;
}) {
  const { open, round, records, onRestart } = props;
  if (!open || !round) return null;

  const m = round.mode;
  const bestScore = records.bestScore[m] ?? 0;
  const bestLevel = records.bestLevel[m] ?? 0;
  const bestTime = records.bestTime[m] ?? 0;
  const bestCombo = records.bestCombo[m] ?? 0;

  return (
    <div className="mg-modal-backdrop" role="dialog" aria-modal="true">
      <div className="mg-modal" role="document">
        <div className="mg-icon">
          <div className="mg-icon-inner">✕</div>
        </div>

        <h2 className="mg-title">O‘yin tugadi</h2>

        <div className="mg-sub" style={{ marginBottom: 10 }}>
          Rejim: <b>{modeLabel(m)}</b>
        </div>

        <div className="mg-stats">
          <div className="mg-stat">
            <div className="mg-stat-num">{round.level}</div>
            <div className="mg-stat-label">DARAJA</div>
          </div>
          <div className="mg-stat">
            <div className="mg-stat-num">{round.score}</div>
            <div className="mg-stat-label">BALL</div>
          </div>
          <div className="mg-stat">
            <div className="mg-stat-num">{fmt(round.elapsed)}</div>
            <div className="mg-stat-label">VAQT</div>
          </div>
        </div>

        <div className="mg-recordBox">
          <div className="mg-recordRow">
            <span>Best score</span> <b>{bestScore}</b>
          </div>
          <div className="mg-recordRow">
            <span>Best level</span> <b>{bestLevel}</b>
          </div>
          <div className="mg-recordRow">
            <span>Best time</span> <b>{bestTime ? fmt(bestTime) : "—"}</b>
          </div>
          <div className="mg-recordRow">
            <span>Best combo</span> <b>{bestCombo}</b>
          </div>
        </div>

        <button type="button" className="mg-btn mg-btn-primary" onClick={onRestart}>
          ↻ Qaytadan boshlash
        </button>

        <Link to="/games" className="mg-btn mg-btn-ghost">
          ⌂ O‘yinlar
        </Link>
      </div>
    </div>
  );
}

export default function MemoryGamePage() {
  const [mode, setMode] = useState<Mode>("CLASSIC");
  const [round, setRound] = useState<Round | null>(null);

  const [records, setRecords] = useState<RecordPack>(() => loadRecords());
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());

  const tickRef = useRef<number | null>(null);

  const totalCells = round ? round.config.gridSize * round.config.gridSize : 0;

  // Derived
  const progress = round ? round.step / Math.max(round.sequence.length, 1) : 0;
  const progressPct = Math.round(progress * 100);

  const showBarPct =
    round && round.phase === "SHOWING"
      ? Math.round((round.showLeft / Math.max(round.config.showSeconds, 1)) * 100)
      : 0;

  const timeAttackPct =
    round && round.mode === "TIME_ATTACK"
      ? Math.round((round.runLeft / 60) * 100)
      : 0;

  // Start/restart
  function start(selectedMode: Mode) {
    const lives = selectedMode === "SURVIVAL" ? 1 : 3;

    if (selectedMode === "DAILY") {
      const d = getDailyInfo();
      // seed = dateSeed + level
      const first = buildRound({
        level: 1,
        mode: "DAILY",
        lives,
        score: 0,
        combo: 0,
        bestCombo: 0,
        seed: (d.seed + 1) >>> 0,
      });
      setRound(first);
      setMode("DAILY");
      return;
    }

    const first = buildRound({
      level: 1,
      mode: selectedMode,
      lives,
      score: 0,
      combo: 0,
      bestCombo: 0,
    });

    setMode(selectedMode);
    setRound(first);
  }

  function nextLevel(prev: Round) {
    const nextLv = prev.level + 1;

    let seed: number | undefined = undefined;
    if (prev.mode === "DAILY") {
      const d = getDailyInfo();
      seed = (d.seed + nextLv) >>> 0;
    }

    const next = buildRound({
      level: nextLv,
      mode: prev.mode,
      lives: prev.lives,
      score: prev.score,
      combo: prev.combo,
      bestCombo: prev.bestCombo,
      seed,
    });

    // TIME ATTACK: vaqt davom etadi, reset emas
    if (prev.mode === "TIME_ATTACK") {
      next.runLeft = prev.runLeft;
      next.elapsed = prev.elapsed;
    }

    return next;
  }

  function stopTicker() {
    if (tickRef.current) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }

  function ensureTicker() {
    if (tickRef.current) return;

    tickRef.current = window.setInterval(() => {
      setRound((r) => {
        if (!r) return r;
        if (r.phase === "OVER" || r.phase === "IDLE") return r;

        // elapsed increases when not SHOWING? (professional: counting active play)
        const elapsed = r.elapsed + 1;

        // TIME ATTACK countdown always after start (SHOWING+PLAYING)
        let runLeft = r.runLeft;
        if (r.mode === "TIME_ATTACK") {
          runLeft = Math.max(0, runLeft - 1);
          if (runLeft === 0) {
            return { ...r, elapsed, runLeft, phase: "OVER", expectedHighlight: null, pressedBad: null };
          }
        }

        // SHOWING countdown
        if (r.phase === "SHOWING") {
          const showLeft = r.showLeft - 1;
          if (showLeft <= 0) {
            return {
              ...r,
              elapsed,
              runLeft,
              showLeft: 0,
              phase: "PLAYING",
              // hide numbers automatically by clearing revealMap in UI logic (phase decides)
            };
          }
          return { ...r, elapsed, runLeft, showLeft };
        }

        // PLAYING & others
        return { ...r, elapsed, runLeft };
      });
    }, 1000);
  }

  // Start ticker when round exists
  useEffect(() => {
    if (!round) return;
    ensureTicker();
    return () => stopTicker();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round?.phase, !!round]);

  // Cleanup ticker on unmount
  useEffect(() => {
    return () => stopTicker();
  }, []);

  // Cell click
  function pickCell(cellIdx: number) {
    setRound((r) => {
      if (!r) return r;
      if (r.phase !== "PLAYING") return r;

      const expected = r.sequence[r.step];

      // wrong
      if (cellIdx !== expected) {
        const lives = r.lives - 1;

        const bad = cellIdx;
        const expectedHighlight = expected;

        const nextPhase = lives <= 0 ? "OVER" : r.phase;

        const combo = 0;

        const updated: Round = {
          ...r,
          lives,
          combo,
          pressedBad: bad,
          expectedHighlight,
        };

        // show helper highlight briefly
        window.setTimeout(() => {
          setRound((rr) => (rr ? { ...rr, pressedBad: null, expectedHighlight: null } : rr));
        }, 900);

        if (nextPhase === "OVER") {
          // push history + update records
          window.setTimeout(() => finalizeGame(updated), 0);
          return { ...updated, phase: "OVER" };
        }

        return updated;
      }

      // correct
      const nextStep = r.step + 1;

      // combo
      const combo = r.combo + 1;
      const bestCombo = Math.max(r.bestCombo, combo);

      // scoring (base + multiplier)
      const base = 6 + r.level; // professional base
      const mult = Math.min(2.2, 1 + combo * 0.06); // clamp multiplier
      const gain = Math.round(base * mult);

      const pressedGood = { ...r.pressedGood, [cellIdx]: true } as Record<number, true>;

      // level clear
      if (nextStep >= r.sequence.length) {
        const cleared: Round = {
          ...r,
          step: nextStep,
          score: r.score + gain,
          combo,
          bestCombo,
          pressedGood,
          phase: "LEVEL_CLEAR",
        };

        // small pause -> next level
        window.setTimeout(() => {
          setRound((rr) => {
            if (!rr) return rr;
            if (rr.phase !== "LEVEL_CLEAR") return rr;
            return nextLevel(rr);
          });
        }, 650);

        return cleared;
      }

      // continue
      return {
        ...r,
        step: nextStep,
        score: r.score + gain,
        combo,
        bestCombo,
        pressedGood,
      };
    });
  }

  function finalizeGame(r: Round) {
    const m = r.mode;

    setRecords((prev) => {
      const next: RecordPack = {
        bestScore: { ...prev.bestScore },
        bestLevel: { ...prev.bestLevel },
        bestTime: { ...prev.bestTime },
        bestCombo: { ...prev.bestCombo },
      };

      next.bestScore[m] = Math.max(next.bestScore[m] ?? 0, r.score);
      next.bestLevel[m] = Math.max(next.bestLevel[m] ?? 0, r.level);
      next.bestCombo[m] = Math.max(next.bestCombo[m] ?? 0, r.bestCombo);

      // best time: smaller is better, store only if finished higher score/level or just minimal
      const curBestTime = next.bestTime[m] ?? 0;
      if (!curBestTime || r.elapsed < curBestTime) next.bestTime[m] = r.elapsed;

      saveRecords(next);
      return next;
    });

    setHistory((prev) => {
      const item: HistoryItem = {
        at: nowMs(),
        mode: r.mode,
        score: r.score,
        level: r.level,
        elapsed: r.elapsed,
      };
      const list = [item, ...prev].slice(0, 10);
      saveHistory(list);
      return list;
    });
  }

  function readyNow() {
    setRound((r) => {
      if (!r) return r;
      if (r.phase !== "SHOWING") return r;
      return { ...r, phase: "PLAYING", showLeft: 0 };
    });
  }

  // Board pointer capture (mobile friendly)
  function onPointerDownBoard(e: React.PointerEvent<HTMLDivElement>) {
    if (!round || round.phase !== "PLAYING") return;

    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

    const target = (e.target as HTMLElement).closest(".mg-cell") as HTMLElement | null;
    if (!target) return;

    const idx = Number(target.dataset.idx);
    if (Number.isFinite(idx)) pickCell(idx);
  }

  // Render numbers only on SHOWING
  const revealMap = round?.phase === "SHOWING" ? round.revealMap : {};

  const livesDots = round ? Array.from({ length: 3 }, (_, i) => i < round.lives) : [];

  return (
    <div className="mg-wrap">
      <div className="container">
        <div className="mg-top">
          <Link className="btn btn-outline" to="/games">← O‘yinlar</Link>
          <div className="mg-chip">🧠 Memory Game (Pro)</div>
        </div>

        {/* Mode selector */}
        <div className="mg-mode card">
          <div className="mg-mode-left">
            <div className="mg-mode-title">Rejim tanlang</div>
            <div className="mg-mode-sub">Classic / Time Attack / Survival / Daily Challenge</div>
          </div>

          <div className="mg-mode-right">
            {(["CLASSIC","TIME_ATTACK","SURVIVAL","DAILY"] as Mode[]).map((m) => (
              <button
                key={m}
                className={`mg-modeBtn ${mode === m ? "active" : ""}`}
                onClick={() => start(m)}
                type="button"
              >
                {modeLabel(m)}
              </button>
            ))}
          </div>
        </div>

        {/* Header stats */}
        <div className="mg-header card">
          <div className="mg-statbox">
            <div className="mg-statbox-item">
              <div className="mg-k">Daraja</div>
              <div className="mg-v">{round ? round.level : "—"}</div>
            </div>

            <div className="mg-statbox-item">
              <div className="mg-k">Ball</div>
              <div className="mg-v">{round ? round.score : "—"}</div>
            </div>

            <div className="mg-statbox-item">
              <div className="mg-k">Combo</div>
              <div className="mg-v mg-combo">{round ? round.combo : "—"}</div>
            </div>

            <div className="mg-statbox-item">
              <div className="mg-k">Lives</div>
              <div className="mg-lives">
                {round ? livesDots.map((on, i) => (
                  <span key={i} className={`mg-life ${on ? "on" : ""}`} />
                )) : <span className="mg-v">—</span>}
              </div>
            </div>

            <div className="mg-statbox-item">
              <div className="mg-k">Vaqt</div>
              <div className="mg-v">{round ? fmt(round.elapsed) : "—"}</div>
            </div>

            <div className="mg-statbox-item">
              <div className="mg-k">Best</div>
              <div className="mg-v mg-v-rec">{records.bestScore[mode] ?? 0}</div>
            </div>
          </div>
        </div>

        <div className="mg-main">
          {/* Left: Game */}
          <div className="mg-game card">
            <div className="mg-game-top">
              <div className="mg-instruction">
                <div className="mg-instruction-title">
                  {!round
                    ? "Boshlash uchun rejim tanlang"
                    : round.phase === "SHOWING"
                      ? "Raqamlarni eslab qoling"
                      : "Ketma-ket bosib chiqing"}
                </div>

                {round?.mode === "TIME_ATTACK" && round && (
                  <div className="mg-progress">
                    <div className="mg-progress-bar">
                      <div className="mg-progress-fill" style={{ width: `${timeAttackPct}%` }} />
                    </div>
                    <div className="mg-progress-chip">{fmt(round.runLeft)}</div>
                  </div>
                )}

                {round?.phase === "SHOWING" && round && (
                  <div className="mg-timer">
                    <div className="mg-timer-bar">
                      <div className="mg-timer-fill" style={{ width: `${showBarPct}%` }} />
                    </div>
                    <div className="mg-timer-chip">{fmt(round.showLeft)}</div>
                  </div>
                )}

                {round?.phase === "PLAYING" && round && (
                  <div className="mg-progress">
                    <div className="mg-progress-bar">
                      <div className="mg-progress-fill" style={{ width: `${progressPct}%` }} />
                    </div>
                    <div className="mg-progress-chip">{progressPct}%</div>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="mg-ready"
                onClick={() => {
                  if (!round) start(mode);
                  else if (round.phase === "SHOWING") readyNow();
                  else if (round.phase === "OVER") start(mode);
                }}
                disabled={!!round && round.phase === "PLAYING"}
                title={!round ? "Boshlash" : round.phase === "SHOWING" ? "Raqamlarni yashirish" : "Qayta boshlash"}
              >
                {!round ? "Boshlash" : round.phase === "SHOWING" ? "✓ Tayyorman!" : round.phase === "OVER" ? "Qayta" : "O‘ynayapti"}
              </button>
            </div>

            {/* Board */}
            <div
              className={`mg-board ${round?.phase === "OVER" ? "is-disabled" : ""}`}
              style={{ gridTemplateColumns: `repeat(${round?.config.gridSize ?? 4}, 1fr)` }}
              onPointerDown={onPointerDownBoard}
            >
              {Array.from({ length: totalCells || 16 }, (_, idx) => {
                const showNum = (revealMap as any)[idx] as number | undefined;

                const good = !!round?.pressedGood[idx];
                const bad = round?.pressedBad === idx;

                const expected = round?.expectedHighlight === idx;

                return (
                  <button
                    type="button"
                    key={idx}
                    data-idx={idx}
                    className={[
                      "mg-cell",
                      showNum ? "is-reveal" : "",
                      good ? "is-good" : "",
                      bad ? "is-bad" : "",
                      expected ? "is-expected" : "",
                    ].join(" ")}
                    onClick={() => pickCell(idx)}
                    disabled={!round || round.phase !== "PLAYING"}
                  >
                    <span className="mg-cell-inner">
                      {showNum ? showNum : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mg-hint">
              💡 Qoidasi: 1 → 2 → 3 ... tartibda bosing. Xato bo‘lsa ❤️ kamayadi.
            </div>
          </div>

          {/* Right: Records + History */}
          <div className="mg-side card">
            <div className="mg-side-head">
              <div className="mg-side-title">🏆 Rekordlar</div>
              <div className="mg-pill">{modeLabel(mode)}</div>
            </div>

            <div className="mg-recGrid">
              <div className="mg-rec">
                <div className="mg-recK">Best score</div>
                <div className="mg-recV">{records.bestScore[mode] ?? 0}</div>
              </div>
              <div className="mg-rec">
                <div className="mg-recK">Best level</div>
                <div className="mg-recV">{records.bestLevel[mode] ?? 0}</div>
              </div>
              <div className="mg-rec">
                <div className="mg-recK">Best time</div>
                <div className="mg-recV">{records.bestTime[mode] ? fmt(records.bestTime[mode]!) : "—"}</div>
              </div>
              <div className="mg-rec">
                <div className="mg-recK">Best combo</div>
                <div className="mg-recV">{records.bestCombo[mode] ?? 0}</div>
              </div>
            </div>

            <div className="mg-side-sub" style={{ marginTop: 14 }}>📜 Oxirgi o‘yinlar</div>
            <div className="mg-history">
              {history.length ? history.map((h) => (
                <div className="mg-hrow" key={h.at}>
                  <div className="mg-hmode">{modeLabel(h.mode)}</div>
                  <div className="mg-hmid">
                    <div className="mg-hscore">{h.score} ball</div>
                    <div className="mg-hmini">Lv {h.level} • {fmt(h.elapsed)}</div>
                  </div>
                </div>
              )) : (
                <div className="mg-empty">Hali history yo‘q.</div>
              )}
            </div>

            <div className="mg-side-foot">
              <div className="mg-mini">This good job! 👍</div>
            </div>
          </div>
        </div>

        <GameOverModal
          open={!!round && round.phase === "OVER"}
          round={round}
          records={records}
          onRestart={() => start(mode)}
        />
      </div>
    </div>
  );
}