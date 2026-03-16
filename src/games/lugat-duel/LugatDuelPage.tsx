import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./LugatDuel.css";

type Mode = "Sinonim" | "Antonim";

type Q = {
  id: string;
  word: string;
  mode: Mode; // sinonimmi yoki antonimmi
  options: string[];
  correctIndex: number;
  note?: string;
};

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function LugatDuelPage() {
  const base = useMemo<Q[]>(
    () => [
      {
        id: "l1",
        word: "Jasur",
        mode: "Sinonim",
        options: ["Qo‘rqoq", "Botir", "Xafa", "Sekin"],
        correctIndex: 1,
        note: "Jasur = Botir",
      },
      {
        id: "l2",
        word: "Katta",
        mode: "Antonim",
        options: ["Ulkan", "Mayda", "Keng", "Balans"],
        correctIndex: 1,
        note: "Katta ↔ Mayda",
      },
      {
        id: "l3",
        word: "Chiroyli",
        mode: "Sinonim",
        options: ["Go‘zal", "Yomon", "Qattiq", "Qora"],
        correctIndex: 0,
        note: "Chiroyli = Go‘zal",
      },
      {
        id: "l4",
        word: "Tez",
        mode: "Antonim",
        options: ["Sekin", "Shiddat", "Chaqqon", "Yengil"],
        correctIndex: 0,
        note: "Tez ↔ Sekin",
      },
      {
        id: "l5",
        word: "Halol",
        mode: "Sinonim",
        options: ["Rostgo‘y", "Ayyor", "Yolg‘onchi", "Hafsalasiz"],
        correctIndex: 0,
        note: "Halol = Rostgo‘y",
      },
      {
        id: "l6",
        word: "Yorug‘",
        mode: "Antonim",
        options: ["Yengil", "Qorong‘i", "Oppoq", "Issiq"],
        correctIndex: 1,
        note: "Yorug‘ ↔ Qorong‘i",
      },
      {
        id: "l7",
        word: "Mehribon",
        mode: "Sinonim",
        options: ["Shafqatsiz", "Badjahl", "Rahmdil", "G‘azabli"],
        correctIndex: 2,
        note: "Mehribon = Rahmdil",
      },
      {
        id: "l8",
        word: "Sokin",
        mode: "Antonim",
        options: ["Shovqinli", "Tinim", "Jim", "Yengil"],
        correctIndex: 0,
        note: "Sokin ↔ Shovqinli",
      },
    ],
    []
  );

  const [seed, setSeed] = useState(1);
  const questions = useMemo(() => shuffle(base), [base, seed]);

  const [modeFilter, setModeFilter] = useState<"Hammasi" | Mode>("Hammasi");
  const filtered = useMemo(() => {
    const list = questions;
    if (modeFilter === "Hammasi") return list;
    return list.filter((q) => q.mode === modeFilter);
  }, [questions, modeFilter]);

  const [duration, setDuration] = useState(60);
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);

  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const bestStreak = useRef(0);

  const totalNow = filtered.length;
  const q = filtered[idx];

  // timer
  useEffect(() => {
    if (!running) return;
    if (timeLeft <= 0) {
      setRunning(false);
      return;
    }
    const t = window.setTimeout(() => setTimeLeft((x) => x - 1), 1000);
    return () => window.clearTimeout(t);
  }, [running, timeLeft]);

  const finished = !running && timeLeft === 0;

  function start() {
    bestStreak.current = 0;
    setScore(0);
    setCorrect(0);
    setWrong(0);
    setStreak(0);

    setIdx(0);
    setPicked(null);
    setLocked(false);

    setTimeLeft(duration);
    setRunning(true);
  }

  function reset() {
    setRunning(false);
    setTimeLeft(duration);
    setScore(0);
    setCorrect(0);
    setWrong(0);
    setStreak(0);
    bestStreak.current = 0;

    setIdx(0);
    setPicked(null);
    setLocked(false);

    setSeed((s) => s + 1);
  }

  function choose(i: number) {
    if (!running || locked) return;
    setPicked(i);
    setLocked(true);

    const ok = i === q.correctIndex;

    if (ok) {
      const ns = streak + 1;
      setStreak(ns);
      bestStreak.current = Math.max(bestStreak.current, ns);

      const add = 10 + Math.min(10, ns); // streak bonus
      setScore((s) => s + add);
      setCorrect((x) => x + 1);
    } else {
      setWrong((x) => x + 1);
      setStreak(0);
    }
  }

  function next() {
    if (!running) return;

    if (idx < totalNow - 1) {
      setIdx((x) => x + 1);
      setPicked(null);
      setLocked(false);
      return;
    }

    // oxiri → yakun
    setTimeLeft(0);
    setRunning(false);
  }

  function restart() {
    setSeed((s) => s + 1);
    setIdx(0);
    setPicked(null);
    setLocked(false);
    setScore(0);
    setCorrect(0);
    setWrong(0);
    setStreak(0);
    bestStreak.current = 0;
    setTimeLeft(duration);
    setRunning(true);
  }

  const percent = totalNow ? Math.round((correct / totalNow) * 100) : 0;

  return (
    <div className="ld-wrap">
      <div className="container">
        <div className="ld-top" data-aos="fade-up">
          <Link className="btn btn-outline" to="/games">← O‘yinlar</Link>
          <div className="ld-chip">📚 Ona tili • Lug‘at Duel</div>
        </div>

        <div className="ld-head" data-aos="fade-up">
          <h1>Lug‘at Duel</h1>
          <p>Berilgan so‘z uchun <b>sinonim</b> yoki <b>antonim</b>ni toping. Streak bonus ball beradi.</p>
        </div>

        <div className="ld-grid">
          {/* LEFT */}
          <div className="card ld-left" data-aos="fade-up">
            <div className="ld-title">⚙️ Sozlamalar</div>

            <div className="ld-row">
              <label>Rejim</label>
              <select
                value={modeFilter}
                onChange={(e) => {
                  setModeFilter(e.target.value as any);
                  setIdx(0);
                  setPicked(null);
                  setLocked(false);
                }}
                disabled={running}
              >
                <option value="Hammasi">Hammasi</option>
                <option value="Sinonim">Sinonim</option>
                <option value="Antonim">Antonim</option>
              </select>
            </div>

            <div className="ld-row">
              <label>Vaqt</label>
              <select
                value={duration}
                onChange={(e) => {
                  const d = Number(e.target.value);
                  setDuration(d);
                  if (!running) setTimeLeft(d);
                }}
                disabled={running}
              >
                <option value={45}>45s</option>
                <option value={60}>60s</option>
                <option value={90}>90s</option>
              </select>
            </div>

            <div className="ld-stats">
              <div className="ld-stat">
                <div className="k">Ball</div>
                <div className="v">{score}</div>
              </div>
              <div className="ld-stat">
                <div className="k">To‘g‘ri</div>
                <div className="v">{correct}</div>
              </div>
              <div className="ld-stat">
                <div className="k">Xato</div>
                <div className="v">{wrong}</div>
              </div>
              <div className="ld-stat">
                <div className="k">Streak</div>
                <div className="v">{streak}</div>
              </div>
            </div>

            <div className="ld-best">
              🏅 Best streak: <b>{bestStreak.current}</b>
            </div>

            <div className="ld-actions">
              {!running ? (
                <button className="btn btn-primary" onClick={start}>
                  {finished ? "Qayta o‘ynash" : "Boshlash"}
                </button>
              ) : (
                <button className="btn btn-outline" onClick={() => setRunning(false)}>Pauza</button>
              )}
              <button className="btn btn-outline" onClick={reset}>Boshidan</button>
            </div>
          </div>

          {/* RIGHT */}
          <div className="card ld-right" data-aos="fade-up" data-aos-delay="120">
            <div className="ld-timer">
              <div className="ld-timer-top">
                <span>⏱ Qolgan vaqt</span>
                <b>{timeLeft}s</b>
              </div>
              <div className="ld-bar">
                <div className="ld-bar-in" style={{ width: `${(timeLeft / duration) * 100}%` }} />
              </div>
            </div>

            {!finished ? (
              <>
                <div className="ld-q">
                  <div className="ld-q-top">
                    <span className="ld-num">{idx + 1}</span>
                    <span className={`ld-mode ${q?.mode === "Sinonim" ? "syn" : "ant"}`}>
                      {q?.mode}
                    </span>
                  </div>

                  <h2>
                    <span className="ld-word">{q?.word}</span>
                    <span className="ld-ask"> uchun {q?.mode.toLowerCase()}ni tanlang</span>
                  </h2>
                </div>

                <div className="ld-options">
                  {q?.options.map((op, i) => {
                    const isCorrect = locked && i === q.correctIndex;
                    const isWrongPick = locked && picked === i && i !== q.correctIndex;

                    return (
                      <button
                        key={op}
                        className={`ld-opt ${isCorrect ? "ok" : ""} ${isWrongPick ? "no" : ""}`}
                        onClick={() => choose(i)}
                        disabled={!running || locked}
                      >
                        <span className="ld-letter">{String.fromCharCode(65 + i)}</span>
                        <span className="ld-op">{op}</span>
                      </button>
                    );
                  })}
                </div>

                {locked && (
                  <div className={`ld-feedback ${picked === q.correctIndex ? "ok" : "no"}`}>
                    {picked === q.correctIndex ? "✅ To‘g‘ri!" : "❌ Xato!"}
                    {q.note ? <span className="ld-note"> {q.note}</span> : null}
                  </div>
                )}

                <div className="ld-next">
                  <button className="btn btn-primary" onClick={next} disabled={!running || !locked}>
                    {idx === totalNow - 1 ? "Yakunlash →" : "Keyingi →"}
                  </button>
                </div>

                {!running && timeLeft > 0 && (
                  <div className="ld-hint">
                    ▶️ “Boshlash”ni bosing. Variant tanlang — “Keyingi” ochiladi.
                  </div>
                )}
              </>
            ) : (
              <div className="ld-finish" data-aos="zoom-in">
                <div className="ld-finish-title">🏁 Tugadi!</div>
                <div className="ld-finish-sub">
                  Natija: <b>{percent}%</b> • Ball: <b>{score}</b> • ✅ {correct} • ❌ {wrong} • Best streak: <b>{bestStreak.current}</b>
                </div>
                <div className="ld-finish-actions">
                  <button className="btn btn-primary" onClick={restart}>Yana o‘ynash</button>
                  <Link className="btn btn-outline" to="/games">O‘yinlar</Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="ld-tip" data-aos="fade-up">
          💡 Maslahat: sinonim/antonim aralash bo‘lsa, tezroq o‘rganiladi. “Sinonim”ni alohida mashq ham qilsa bo‘ladi.
        </div>
      </div>
    </div>
  );
}
