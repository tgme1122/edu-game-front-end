import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./QuickMath.css";

type Op = "+" | "-" | "×" | "÷";

type Question = {
  a: number;
  b: number;
  op: Op;
  answer: number;
};

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick<T>(arr: T[]) {
  return arr[randInt(0, arr.length - 1)];
}

function makeQuestion(level: "Oddiy" | "O‘rta" | "Murakkab"): Question {
  const ops: Op[] =
    level === "Oddiy" ? ["+", "-"] :
    level === "O‘rta" ? ["+", "-", "×"] :
    ["+", "-", "×", "÷"];

  const op = pick(ops);

  if (op === "+") {
    const a = randInt(5, level === "Murakkab" ? 120 : level === "O‘rta" ? 60 : 30);
    const b = randInt(5, level === "Murakkab" ? 120 : level === "O‘rta" ? 60 : 30);
    return { a, b, op, answer: a + b };
  }

  if (op === "-") {
    let a = randInt(5, level === "Murakkab" ? 120 : level === "O‘rta" ? 60 : 30);
    let b = randInt(5, level === "Murakkab" ? 120 : level === "O‘rta" ? 60 : 30);
    if (b > a) [a, b] = [b, a];
    return { a, b, op, answer: a - b };
  }

  if (op === "×") {
    const max = level === "Murakkab" ? 20 : level === "O‘rta" ? 12 : 10;
    const a = randInt(2, max);
    const b = randInt(2, max);
    return { a, b, op, answer: a * b };
  }

  // ÷ (doim butun chiqishi uchun)
  const max = level === "Murakkab" ? 18 : 12;
  const b = randInt(2, max);
  const ans = randInt(2, max);
  const a = b * ans;
  return { a, b, op, answer: ans };
}

function formatQ(q: Question) {
  return `${q.a} ${q.op} ${q.b}`;
}

export default function QuickMathPage() {
  const [level, setLevel] = useState<"Oddiy" | "O‘rta" | "Murakkab">("Oddiy");
  const [duration, setDuration] = useState(60); // sekund
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);

  const [q, setQ] = useState<Question>(() => makeQuestion("Oddiy"));
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const bestStreak = useRef(0);

  const [lastResult, setLastResult] = useState<null | "ok" | "no">(null);

  const progress = useMemo(() => {
    const p = (timeLeft / duration) * 100;
    return Math.max(0, Math.min(100, p));
  }, [timeLeft, duration]);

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

  // level o‘zgarsa — yangi savol
  useEffect(() => {
    if (!running) setQ(makeQuestion(level));
  }, [level]);

  function start() {
    bestStreak.current = 0;
    setScore(0);
    setCorrect(0);
    setWrong(0);
    setStreak(0);
    setLastResult(null);

    setTimeLeft(duration);
    setQ(makeQuestion(level));
    setInput("");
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
    setLastResult(null);
    setInput("");
    setQ(makeQuestion(level));
  }

  function submit() {
    if (!running) return;

    const v = Number(input.trim());
    if (!Number.isFinite(v)) return;

    if (v === q.answer) {
      const add = 10 + Math.min(10, streak); // streak bilan bonus
      setScore((s) => s + add);
      setCorrect((x) => x + 1);

      const ns = streak + 1;
      setStreak(ns);
      bestStreak.current = Math.max(bestStreak.current, ns);

      setLastResult("ok");
    } else {
      setWrong((x) => x + 1);
      setStreak(0);
      setLastResult("no");
    }

    setInput("");
    setQ(makeQuestion(level));

    // feedback 400ms
    window.setTimeout(() => setLastResult(null), 400);
  }

  // Enter bilan submit
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") submit();
  }

  const finished = !running && timeLeft === 0;

  return (
    <div className="qm-wrap">
      <div className="container">
        <div className="qm-top" data-aos="fade-up">
          <Link className="btn btn-outline" to="/games">← O‘yinlar</Link>
          <div className="qm-chip">⚡ Matematika • Tez hisobla</div>
        </div>

        <div className="qm-head" data-aos="fade-up">
          <h1>Tez hisobla</h1>
          <p>Misollarni tez yeching va ball to‘plang. Streak qanchalik yuqori bo‘lsa, bonus shunchalik katta!</p>
        </div>

        <div className="qm-grid">
          {/* LEFT: settings + stats */}
          <div className="card qm-left" data-aos="fade-up">
            <div className="qm-block">
              <div className="qm-title">⚙️ Sozlamalar</div>

              <div className="qm-row">
                <label>Daraja</label>
                <select value={level} onChange={(e) => setLevel(e.target.value as any)} disabled={running}>
                  <option value="Oddiy">Oddiy</option>
                  <option value="O‘rta">O‘rta</option>
                  <option value="Murakkab">Murakkab</option>
                </select>
              </div>

              <div className="qm-row">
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
                  <option value={30}>30s</option>
                  <option value={60}>60s</option>
                  <option value={90}>90s</option>
                </select>
              </div>
            </div>

            <div className="qm-block">
              <div className="qm-title">📊 Natijalar</div>

              <div className="qm-stats">
                <div className="qm-stat">
                  <div className="k">Ball</div>
                  <div className="v">{score}</div>
                </div>
                <div className="qm-stat">
                  <div className="k">To‘g‘ri</div>
                  <div className="v">{correct}</div>
                </div>
                <div className="qm-stat">
                  <div className="k">Xato</div>
                  <div className="v">{wrong}</div>
                </div>
                <div className="qm-stat">
                  <div className="k">Streak</div>
                  <div className="v">{streak}</div>
                </div>
              </div>

              <div className="qm-best">
                🏅 Eng yaxshi streak: <b>{bestStreak.current}</b>
              </div>
            </div>

            <div className="qm-actions">
              {!running ? (
                <button className="btn btn-primary" onClick={start}>
                  {finished ? "Qayta o‘ynash" : "Boshlash"}
                </button>
              ) : (
                <button className="btn btn-outline" onClick={() => setRunning(false)}>
                  Pauza
                </button>
              )}

              <button className="btn btn-outline" onClick={reset}>
                Boshidan
              </button>
            </div>
          </div>

          {/* RIGHT: game */}
          <div className="card qm-right" data-aos="fade-up" data-aos-delay="120">
            <div className="qm-timer">
              <div className="qm-timer-top">
                <span>⏱ Qolgan vaqt</span>
                <b>{timeLeft}s</b>
              </div>
              <div className="qm-bar">
                <div className="qm-bar-in" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className={`qm-question ${lastResult === "ok" ? "ok" : ""} ${lastResult === "no" ? "no" : ""}`}>
              {formatQ(q)}
            </div>

            <div className="qm-inputs">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Javob..."
                inputMode="numeric"
                disabled={!running}
              />
              <button className="btn btn-primary" onClick={submit} disabled={!running}>
                Tekshirish
              </button>
            </div>

            {!running && !finished && (
              <div className="qm-hint">
                ▶️ “Boshlash”ni bosing. Keyin javobni yozib <b>Enter</b> qiling.
              </div>
            )}

            {finished && (
              <div className="qm-finish" data-aos="zoom-in">
                <div className="qm-finish-title">⏱ Vaqt tugadi!</div>
                <div className="qm-finish-sub">
                  Ball: <b>{score}</b> • To‘g‘ri: <b>{correct}</b> • Xato: <b>{wrong}</b> • Best streak: <b>{bestStreak.current}</b>
                </div>
                <button className="btn btn-primary" onClick={start}>Yana o‘ynash</button>
              </div>
            )}
          </div>
        </div>

        <div className="qm-tip" data-aos="fade-up">
          💡 Maslahat: “Oddiy”dan boshlang, keyin “O‘rta/Murakkab”ga o‘ting. Streak bonus ball beradi.
        </div>
      </div>
    </div>
  );
}
