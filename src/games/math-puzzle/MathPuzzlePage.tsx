import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./MathPuzzle.css";

type Puzzle = {
  id: string;
  title: string;
  question: string;
  answer: string;      // string qilamiz: "12", "A", "24" va h.k.
  hint?: string;
  explanation?: string;
};

function norm(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, "");
}

export default function MathPuzzlePage() {
  const puzzles = useMemo<Puzzle[]>(
    () => [
      {
        id: "p1",
        title: "Tez hisob",
        question: "8 + 7 × 2 = ?",
        answer: "22",
        hint: "Avval ko‘paytirish.",
        explanation: "7×2=14, 8+14=22",
      },
      {
        id: "p2",
        title: "Kvadratlar",
        question: "1 + 4 + 9 + 16 = ?",
        answer: "30",
        hint: "Bular 1²,2²,3²,4².",
        explanation: "1+4+9+16=30",
      },
      {
        id: "p3",
        title: "Mantiq",
        question: "Bir sonning 3 baravari 27 ga teng. Son nechchi?",
        answer: "9",
        hint: "27/3",
        explanation: "27 ÷ 3 = 9",
      },
      {
        id: "p4",
        title: "Kasr",
        question: "3/4 ning 20% i nechaga teng? (butun son)",
        answer: "15",
        hint: "20% = 1/5",
        explanation: "3/4 × 1/5 = 3/20 = 0.15 → 15%",
      },
      {
        id: "p5",
        title: "Ketma-ketlik",
        question: "2, 4, 8, 16, ?",
        answer: "32",
        hint: "Har safar 2 ga ko‘paymoqda.",
        explanation: "16×2=32",
      },
      {
        id: "p6",
        title: "Yosh masalasi",
        question: "Ali 12 yoshda. Uka undan 3 yosh kichik. Uka nechchi yoshda?",
        answer: "9",
        hint: "12-3",
        explanation: "12 − 3 = 9",
      },
    ],
    []
  );

  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [locked, setLocked] = useState(false);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);

  const [result, setResult] = useState<null | "ok" | "no">(null);
  const [showHint, setShowHint] = useState(false);

  const total = puzzles.length;
  const finished = idx >= total;

  const cur = puzzles[idx];

  function check() {
    if (locked || finished) return;

    const ok = norm(input) === norm(cur.answer);

    setLocked(true);
    setResult(ok ? "ok" : "no");

    if (ok) {
      const ns = streak + 1;
      setStreak(ns);
      setBest((b) => Math.max(b, ns));
      setScore((s) => s + 15 + Math.min(10, ns)); // bonus
    } else {
      setStreak(0);
    }
  }

  function next() {
    if (!locked) return;
    setIdx((x) => x + 1);
    setInput("");
    setLocked(false);
    setResult(null);
    setShowHint(false);
  }

  function restart() {
    setIdx(0);
    setInput("");
    setLocked(false);
    setResult(null);
    setShowHint(false);

    setScore(0);
    setStreak(0);
    setBest(0);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      if (!locked) check();
      else next();
    }
  }

  const progress = Math.round(((Math.min(idx, total) + (locked ? 1 : 0)) / total) * 100);

  return (
    <div className="mp-wrap">
      <div className="container">
        <div className="mp-top" data-aos="fade-up">
          <Link className="btn btn-outline" to="/games">← O‘yinlar</Link>
          <div className="mp-chip">🧩 Matematika • Math Puzzle</div>
        </div>

        <div className="mp-head" data-aos="fade-up">
          <h1>Math Puzzle</h1>
          <p>Mantiqiy masalalarni yeching. Javobni yozing, tekshiring, keyingisiga o‘ting.</p>
        </div>

        <div className="mp-grid">
          {/* LEFT STATS */}
          <div className="card mp-left" data-aos="fade-up">
            <div className="mp-title">📊 Holat</div>

            <div className="mp-progress">
              <div className="mp-progress-top">
                <span>PROGRESS</span>
                <b>{progress}%</b>
              </div>
              <div className="mp-bar">
                <div className="mp-bar-in" style={{ width: `${progress}%` }} />
              </div>
              <div className="mp-mini">
                Savol: <b>{Math.min(idx + 1, total)}</b> / <b>{total}</b>
              </div>
            </div>

            <div className="mp-stats">
              <div className="mp-stat">
                <div className="k">Ball</div>
                <div className="v">{score}</div>
              </div>
              <div className="mp-stat">
                <div className="k">Streak</div>
                <div className="v">{streak}</div>
              </div>
              <div className="mp-stat">
                <div className="k">Best</div>
                <div className="v">{best}</div>
              </div>
            </div>

            <div className="mp-actions">
              <button className="btn btn-primary" onClick={restart}>Qayta boshlash</button>
              <Link className="btn btn-outline" to="/games">Ro‘yxat</Link>
            </div>
          </div>

          {/* RIGHT GAME */}
          <div className="card mp-right" data-aos="fade-up" data-aos-delay="120">
            {!finished ? (
              <>
                <div className="mp-card">
                  <div className="mp-card-top">
                    <span className="mp-num">{idx + 1}</span>
                    <span className="mp-tag">{cur.title}</span>
                  </div>

                  <div className="mp-q">{cur.question}</div>

                  <div className="mp-controls">
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={onKeyDown}
                      placeholder="Javob..."
                      disabled={locked}
                    />

                    {!locked ? (
                      <button className="btn btn-primary" onClick={check} disabled={!input.trim()}>
                        Tekshirish
                      </button>
                    ) : (
                      <button className="btn btn-primary" onClick={next}>
                        Keyingi →
                      </button>
                    )}
                  </div>

                  <div className="mp-subcontrols">
                    <button
                      className="btn btn-outline"
                      onClick={() => setShowHint((x) => !x)}
                      disabled={!cur.hint}
                    >
                      {showHint ? "Hintni yopish" : "Hint"}
                    </button>

                    <div className={`mp-result ${result ?? ""}`}>
                      {result === "ok" ? "✅ To‘g‘ri!" : result === "no" ? "❌ Xato!" : " "}
                    </div>
                  </div>

                  {showHint && cur.hint && (
                    <div className="mp-hint" data-aos="fade-up">
                      💡 {cur.hint}
                    </div>
                  )}

                  {locked && cur.explanation && (
                    <div className="mp-explain" data-aos="fade-up">
                      <b>Izoh:</b> {cur.explanation}
                    </div>
                  )}
                </div>

                <div className="mp-foot">
                  Enter: {locked ? "Keyingi" : "Tekshirish"} • To‘g‘ri javob: <b>bonus</b> ball beradi.
                </div>
              </>
            ) : (
              <div className="mp-finish" data-aos="zoom-in">
                <div className="mp-finish-title">🏁 Tugadi!</div>
                <div className="mp-finish-sub">
                  Ball: <b>{score}</b> • Best streak: <b>{best}</b>
                </div>
                <div className="mp-finish-actions">
                  <button className="btn btn-primary" onClick={restart}>Yana o‘ynash</button>
                  <Link className="btn btn-outline" to="/games">O‘yinlar</Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mp-tip" data-aos="fade-up">
          💡 Maslahat: Javobni yozib Enter bosing — tezroq o‘ynaysiz.
        </div>
      </div>
    </div>
  );
}
