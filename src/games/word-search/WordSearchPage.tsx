import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import confetti from "canvas-confetti";
import "./WordSearch.css";

type Cell = { r: number; c: number };
type Team = 1 | 2;

const DIRS: Cell[] = [
  { r: 0, c: 1 }, { r: 0, c: -1 }, { r: 1, c: 0 }, { r: -1, c: 0 },
  { r: 1, c: 1 }, { r: 1, c: -1 }, { r: -1, c: 1 }, { r: -1, c: -1 },
];

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick<T>(arr: T[]) { return arr[randInt(0, arr.length - 1)]; }

function makeEmptyGrid(n: number) {
  return Array.from({ length: n }, () => Array.from({ length: n }, () => ""));
}
function inBounds(n: number, r: number, c: number) {
  return r >= 0 && c >= 0 && r < n && c < n;
}

function tryPlaceWord(grid: string[][], word: string) {
  const n = grid.length;
  const W = word.toUpperCase();

  for (let tries = 0; tries < 900; tries++) {
    const dir = pick(DIRS);
    const startR = randInt(0, n - 1);
    const startC = randInt(0, n - 1);

    const endR = startR + dir.r * (W.length - 1);
    const endC = startC + dir.c * (W.length - 1);
    if (!inBounds(n, endR, endC)) continue;

    let ok = true;
    const path: Cell[] = [];

    for (let i = 0; i < W.length; i++) {
      const r = startR + dir.r * i;
      const c = startC + dir.c * i;
      const ch = W[i];
      const existing = grid[r][c];
      if (existing !== "" && existing !== ch) { ok = false; break; }
      path.push({ r, c });
    }

    if (!ok) continue;
    path.forEach((p, i) => { grid[p.r][p.c] = W[i]; });
    return path;
  }
  return null;
}

function fillRandom(grid: string[][]) {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid.length; c++) {
      if (grid[r][c] === "") grid[r][c] = letters[randInt(0, letters.length - 1)];
    }
  }
}

function buildGame(words: string[], size: number) {
  const grid = makeEmptyGrid(size);

  const sorted = [...words].map(w => w.toUpperCase()).sort((a, b) => b.length - a.length);
  for (const w of sorted) {
    if (w.length < 2) continue;
    tryPlaceWord(grid, w);
  }

  fillRandom(grid);
  return { grid };
}

function sign(x: number) { return x === 0 ? 0 : x > 0 ? 1 : -1; }

function computeLinePath(a: Cell, b: Cell): Cell[] {
  const dr = sign(b.r - a.r);
  const dc = sign(b.c - a.c);

  // faqat to‘g‘ri chiziq: gorizontal/vertikal/diagonal
  if (!(dr === 0 || dc === 0 || Math.abs(b.r - a.r) === Math.abs(b.c - a.c))) return [a];

  const len = Math.max(Math.abs(b.r - a.r), Math.abs(b.c - a.c));
  const out: Cell[] = [];
  for (let i = 0; i <= len; i++) out.push({ r: a.r + dr * i, c: a.c + dc * i });
  return out;
}

function cellKey(p: Cell) { return `${p.r}:${p.c}`; }

function normalizeWord(w: string) {
  return w.trim().toUpperCase().replace(/\s+/g, "");
}

function originFromEl(el: HTMLElement, yBias: number = 0.18) {
  const rect = el.getBoundingClientRect();
  const x = (rect.left + rect.width / 2) / window.innerWidth;
  const y = (rect.top + rect.height * yBias) / window.innerHeight;
  return {
    x: Math.min(0.95, Math.max(0.05, x)),
    y: Math.min(0.95, Math.max(0.05, y)),
  };
}

export default function WordSearchPage() {
  const [size] = useState(12);

  const [words, setWords] = useState<string[]>(["SALOM", "USTOZ", "DARS", "KITOB", "OQISH"]);
  const [wordInput, setWordInput] = useState("");

  const [seed, setSeed] = useState(1);
  const { grid } = useMemo(() => buildGame(words, size), [words, size, seed]);

  // word -> team
  const [claimedBy, setClaimedBy] = useState<Record<string, Team>>({});

  // team bo‘yicha topilgan cell highlight
  const [teamCells, setTeamCells] = useState<Record<Team, Set<string>>>({
    1: new Set(),
    2: new Set(),
  });

  // har bir board uchun drag state
  const [drag, setDrag] = useState<Record<Team, boolean>>({ 1: false, 2: false });
  const [start, setStart] = useState<Record<Team, Cell | null>>({ 1: null, 2: null });
  const [selected, setSelected] = useState<Record<Team, Cell[]>>({ 1: [], 2: [] });

  // winner
  const [winner, setWinner] = useState<Team | null>(null);

  const total = words.length;
  const done1 = Object.values(claimedBy).filter(t => t === 1).length;
  const done2 = Object.values(claimedBy).filter(t => t === 2).length;

  const allClaimed = total > 0 && (done1 + done2) === total;
  const isDraw = allClaimed && done1 === done2;

  // confetti board ref
  const boardWrapRef1 = useRef<HTMLDivElement | null>(null);
  const boardWrapRef2 = useRef<HTMLDivElement | null>(null);
  const lastBoomKey = useRef<string>("");

  function addWord() {
    const w = normalizeWord(wordInput);
    if (!w) return;
    if (w.length < 2) return;
    if (!/^[A-Z]+$/.test(w)) return;

    setWords(prev => {
      const up = prev.map(x => x.toUpperCase());
      if (up.includes(w)) return prev;
      return [...prev, w];
    });

    setWordInput("");
    setSeed(x => x + 1);
  }

  function removeWord(w: string) {
    const W = w.toUpperCase();
    setWords(prev => prev.filter(x => x.toUpperCase() !== W));

    setClaimedBy(prev => {
      const copy = { ...prev };
      delete copy[W];
      return copy;
    });

    setTeamCells({ 1: new Set(), 2: new Set() });
    setWinner(null);
    lastBoomKey.current = "";
  }

  function resetAll() {
    setClaimedBy({});
    setTeamCells({ 1: new Set(), 2: new Set() });
    setDrag({ 1: false, 2: false });
    setStart({ 1: null, 2: null });
    setSelected({ 1: [], 2: [] });
    setWinner(null);
    lastBoomKey.current = "";
  }

  function onDown(team: Team, r: number, c: number) {
    setDrag(d => ({ ...d, [team]: true }));
    setStart(s => ({ ...s, [team]: { r, c } }));
    setSelected(sel => ({ ...sel, [team]: [{ r, c }] }));
  }

  function onEnter(team: Team, r: number, c: number) {
    if (!drag[team] || !start[team]) return;
    const cur = { r, c };
    setSelected(sel => ({ ...sel, [team]: computeLinePath(start[team]!, cur) }));
  }

  function onUp(team: Team) {
    if (!drag[team]) return;

    setDrag(d => ({ ...d, [team]: false }));

    const sel = selected[team];
    if (!sel.length) {
      setStart(s => ({ ...s, [team]: null }));
      return;
    }

    const word = sel.map(p => grid[p.r][p.c]).join("").toUpperCase();
    const rev = word.split("").reverse().join("");

    const match = words.map(w => w.toUpperCase()).find(w => w === word || w === rev);

    if (match && !claimedBy[match]) {
      setClaimedBy(prev => ({ ...prev, [match]: team }));

      setTeamCells(prev => {
        const copy: Record<Team, Set<string>> = {
          1: new Set(prev[1]),
          2: new Set(prev[2]),
        };
        sel.forEach(p => copy[team].add(cellKey(p)));
        return copy;
      });
    }

    setStart(s => ({ ...s, [team]: null }));
    setSelected(selState => ({ ...selState, [team]: [] }));
  }

  // winner + confetti
  useEffect(() => {
    if (!allClaimed) {
      setWinner(null);
      lastBoomKey.current = "";
      return;
    }

    let w: Team | null = null;
    if (done1 > done2) w = 1;
    else if (done2 > done1) w = 2;
    else w = null;

    setWinner(w);

    if (!w) return;

    const key = `boom-${w}-${done1}-${done2}-${total}`;
    if (lastBoomKey.current === key) return;
    lastBoomKey.current = key;

    const el = w === 1 ? boardWrapRef1.current : boardWrapRef2.current;
    if (!el) return;

    const origin = originFromEl(el, 0.18);

    const boom = () =>
      confetti({
        particleCount: 170,
        spread: 85,
        startVelocity: 48,
        ticks: 240,
        gravity: 1.1,
        scalar: 1,
        origin,
      });

    boom();
    const t = setTimeout(boom, 220);
    return () => clearTimeout(t);
  }, [allClaimed, done1, done2, total]);

  function WordPanel({ team }: { team: Team }) {
    return (
      <div className="ws-left card">
        <div className="ws-left-title">🏆 Jamoa {team} — So‘zlar</div>

        <div className="ws-words">
          {words.map((w) => {
            const W = w.toUpperCase();
            const owner = claimedBy[W];
            return (
              <div
                key={W}
                className={`ws-word ${owner ? "found" : ""} ${owner === 1 ? "t1" : ""} ${owner === 2 ? "t2" : ""}`}
              >
                <span>{W}</span>
                <span className="ws-word-status">
                  {owner ? (owner === 1 ? "🏁 J1" : "🏁 J2") : ""}
                </span>
              </div>
            );
          })}
        </div>

        <div className="ws-progress">
          <div className="ws-progress-top">
            <span>JAMOA {team} HISOBI</span>
            <span>{team === 1 ? done1 : done2}/{total}</span>
          </div>
          <div className="ws-bar">
            <div
              className={`ws-bar-in ${team === 1 ? "t1" : "t2"}`}
              style={{ width: `${((team === 1 ? done1 : done2) / Math.max(total, 1)) * 100}%` }}
            />
          </div>
          <div className="ws-percent">
            {Math.round(((team === 1 ? done1 : done2) / Math.max(total, 1)) * 100)}% bajarildi
          </div>
        </div>
      </div>
    );
  }

  function Board({ team }: { team: Team }) {
    const isWinner = winner === team;

    return (
      <div
        className={`ws-right card ${isWinner ? "winner" : ""}`}
        ref={team === 1 ? boardWrapRef1 : boardWrapRef2}
      >
        <div className="ws-right-title">
          <span className="ws-num">{team}</span>
          Jamoa {team} maydoni
        </div>

        {isWinner && (
          <div className="ws-win-overlay">
            <div className="ws-win-badge">🎉 Tabriklaymiz! Jamoa {team} yutdi! 💥</div>
          </div>
        )}

        {isDraw && (
          <div className="ws-win-overlay">
            <div className="ws-win-badge">🤝 Durang! Ikkala jamoa ham zo‘r! 🎉</div>
          </div>
        )}

        {/* ✅ MUHIM: pointer capture BOARD’da (cell’da emas!) */}
        <div
          className="ws-board"
          onPointerDown={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

            const target = (e.target as HTMLElement).closest(".ws-cell") as HTMLElement | null;
            if (!target) return;

            const r = Number(target.dataset.r);
            const c = Number(target.dataset.c);
            onDown(team, r, c);
          }}
          onPointerMove={(e) => {
            if (!drag[team] || !start[team]) return;

            const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
            const cell = el?.closest(".ws-cell") as HTMLElement | null;
            if (!cell) return;

            const r = Number(cell.dataset.r);
            const c = Number(cell.dataset.c);
            onEnter(team, r, c);
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            onUp(team);
          }}
          onPointerCancel={() => onUp(team)}
          onPointerLeave={() => drag[team] && onUp(team)}
        >
          {grid.map((row, r) => (
            <div className="ws-row" key={r}>
              {row.map((ch, c) => {
                const k = `${r}:${c}`;
                const isSel = selected[team].some(p => p.r === r && p.c === c);
                const isFoundT1 = teamCells[1].has(k);
                const isFoundT2 = teamCells[2].has(k);

                return (
                  <button
                    type="button"
                    key={k}
                    data-r={r}
                    data-c={c}
                    className={[
                      "ws-cell",
                      isSel ? "sel" : "",
                      isFoundT1 ? "found t1" : "",
                      isFoundT2 ? "found t2" : "",
                    ].join(" ")}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="ws-wrap">
      <div className="container">
        <div className="ws-top" data-aos="fade-up">
          <Link className="btn btn-outline" to="/games">← O‘yinlar</Link>
          <div className="ws-chip">🔎 2 jamoali so‘z qidirish</div>
        </div>

        <div className="ws-head" data-aos="fade-up">
          <h1>Word Search — 2 Jamoa</h1>
          <p>Har bir jamoa o‘z jadvalidan so‘zlarni tortib topadi. Kim birinchi topsa — o‘shaniki.</p>
        </div>

        {/* ✅ 1-qator: 2 ta jadval */}
        <div className="ws-boards-row" data-aos="fade-up">
          <div className="ws-boards-2">
            <Board team={1} />
            <Board team={2} />
          </div>
        </div>

        {/* ✅ 2-qator: pastda so‘z qo‘shish + jamoalar */}
        <div className="ws-bottom-row" data-aos="fade-up">
          <div className="ws-bottom-grid">
            <div className="card ws-add">
              <div className="ws-left-title">➕ So‘z qo‘shish</div>

              <div className="ws-add-row">
                <input
                  className="ws-input"
                  value={wordInput}
                  onChange={(e) => setWordInput(e.target.value)}
                  placeholder="Masalan: MAKTAB"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addWord();
                  }}
                />
                <button type="button" className="btn btn-primary" onClick={addWord}>Qo‘shish</button>
                <button type="button" className="btn btn-outline" onClick={() => setSeed(x => x + 1)}>Grid yangilash</button>
                <button type="button" className="btn btn-outline" onClick={resetAll}>Boshidan</button>
              </div>

              <div className="ws-mini">
                {words.map(w => (
                  <button
                    type="button"
                    key={w}
                    className="ws-pill"
                    onClick={() => removeWord(w)}
                    title="O‘chirish"
                  >
                    {w.toUpperCase()} ✖
                  </button>
                ))}
              </div>
            </div>

            <div className="ws-teams">
              <WordPanel team={1} />
              <WordPanel team={2} />
            </div>
          </div>
        </div>

        <div className="ws-tip" data-aos="fade-up">
          💡 Maslahat: Faqat to‘g‘ri chiziq bo‘ylab (gorizontal, vertikal, diagonal) belgilang.
        </div>
      </div>
    </div>
  );
}