import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./GrammarRush.css";

import { getMyQuestions } from "../../api/questionApi";
import AddGrammarQuestionModal from "./AddGrammarQuestionModal";
import { renderSentenceWithBlank } from "../../utils/renderSentenceWithBlank";
import { tokenStore } from "../../utils/http";

type Q = {
  id: string;
  sentence: string;
  options: string[];
  correctIndex: number;
  rule?: string;
};

type BackendQuestion = {
  id: string;
  game_key: string;
  question_text: string;
  options?: string[] | null;
  correct_answer: string;
  difficulty?: string | null;
};

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// duplicate'larni case-insensitive olib tashlaydi
function uniqInsensitive(arr: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of arr) {
    const v = (raw ?? "").trim();
    if (!v) continue;
    const key = v.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(v);
  }
  return out;
}

// backend savolini o'yin formatiga xavfsiz moslaydi (qattiq validatsiyasiz)
function toGrammarRushQ(x: BackendQuestion): Q | null {
  const sentence = (x.question_text ?? "").trim();
  if (!sentence) return null;

  const correct = (x.correct_answer ?? "").trim();

  // options'ni tozalaymiz
  let options = uniqInsensitive(x.options ?? []);

  // options bo'sh bo'lsa ham correct'dan option yaratamiz
  if (!options.length && correct) options = [correct];

  // correct options ichida bo'lmasa options'ga qo'shib yuboramiz
  if (correct) {
    const has = options.some((o) => o.toLowerCase() === correct.toLowerCase());
    if (!has) options = [...options, correct];
  }

  // minimal fallback: o'yinda kamida 2 ta ko'rsatish kerak
  if (options.length === 1) options = [options[0], options[0]];
  if (options.length === 0) return null;

  const correctIndex = correct
    ? options.findIndex((o) => o.toLowerCase() === correct.toLowerCase())
    : 0;

  return {
    id: x.id,
    sentence,
    options,
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
  };
}

export default function GrammarRushPage() {
  // 🔑 typedan keladigan gameKey
  const gameKey = "grammar-rush";

  // token
  const token = tokenStore.getAccess();

  const [base, setBase] = useState<Q[]>([]);
  const [loadErr, setLoadErr] = useState("");
  const [loading, setLoading] = useState(false);

  const [openAdd, setOpenAdd] = useState(false);

  async function loadQuestions() {
    setLoadErr("");
    setLoading(true);
    try {
      if (!token) {
        setLoadErr("Token topilmadi");
        setBase([]);
        return;
      }

      const data = (await getMyQuestions(token, gameKey)) as BackendQuestion[];

      // faqat grammar-rush savollari
      const onlyThisGame = data.filter((q) => q.game_key === gameKey);

      const mapped = onlyThisGame.map(toGrammarRushQ).filter(Boolean) as Q[];

      setBase(mapped);
    } catch (e: any) {
      setLoadErr(e?.response?.data?.detail ?? "Savollarni yuklab bo‘lmadi");
      setBase([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameKey, token]);

  const [seed, setSeed] = useState(1);
  const questions = useMemo(() => shuffle(base), [base, seed]);

  const [duration, setDuration] = useState(45);
  const [timeLeft, setTimeLeft] = useState(45);
  const [running, setRunning] = useState(false);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);

  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);

  const total = questions.length;
  const finished = !running && timeLeft === 0;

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

  function start() {
    if (base.length === 0) return;

    setSeed((s) => s + 1);
    setScore(0);
    setCorrect(0);
    setWrong(0);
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
    setIdx(0);
    setPicked(null);
    setLocked(false);
    setSeed((s) => s + 1);
  }

  function next() {
    if (!running) return;
    if (idx < total - 1) {
      setIdx((x) => x + 1);
      setPicked(null);
      setLocked(false);
      return;
    }
    setTimeLeft(0);
    setRunning(false);
  }

  function choose(i: number) {
    if (!running || locked) return;
    setPicked(i);
    setLocked(true);

    const q = questions[idx];
    const ok = i === q.correctIndex;

    if (ok) {
      setCorrect((x) => x + 1);
      setScore((s) => s + 10 + Math.min(10, timeLeft > 0 ? 2 : 0));
    } else {
      setWrong((x) => x + 1);
    }

    // ✅ tanlagandan keyin avtomatik keyingi savol
    window.setTimeout(() => {
      next();
    }, 550);
  }

  const q = total > 0 ? questions[Math.min(idx, total - 1)] : null;
  const progress = total > 0 ? Math.round(((idx + 1) / total) * 100) : 0;

  return (
    <div className="gr-wrap">
      <div className="container">
        <div className="gr-top" data-aos="fade-up">
          <Link className="btn btn-outline" to="/games">
            ← O‘yinlar
          </Link>
          <div className="gr-chip">🇬🇧 Ingliz tili • Grammar Rush</div>

          {token && (
            <button className="btn btn-outline" onClick={() => setOpenAdd(true)}>
              + Savol qo‘shish
            </button>
          )}
        </div>

        <div className="gr-head" data-aos="fade-up">
          <h1>Grammar Rush</h1>
          <p>Bo‘sh joyga mos variantni tanlang. Tez va aniq ishlang — vaqt cheklangan!</p>
        </div>

        <div className="gr-grid">
          {/* LEFT */}
          <div className="card gr-left" data-aos="fade-up">
            <div className="gr-title">⚙️ O‘yin</div>

            {loadErr && (
              <div className="gr-hint" style={{ borderColor: "crimson" }}>
                ❌ {loadErr}
              </div>
            )}

            {!loadErr && loading && <div className="gr-hint">⏳ Savollar yuklanmoqda...</div>}

            {!loading && !loadErr && base.length === 0 && (
              <div className="gr-hint">⚠️ Hozircha savol yo‘q. “Savol qo‘shish”dan qo‘shing.</div>
            )}

            <div className="gr-timer">
              <div className="gr-timer-top">
                <span>⏱ Qolgan vaqt</span>
                <b>{timeLeft}s</b>
              </div>
              <div className="gr-bar">
                <div
                  className="gr-bar-in"
                  style={{ width: `${duration > 0 ? (timeLeft / duration) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="gr-stats">
              <div className="gr-stat">
                <div className="k">Ball</div>
                <div className="v">{score}</div>
              </div>
              <div className="gr-stat">
                <div className="k">To‘g‘ri</div>
                <div className="v">{correct}</div>
              </div>
              <div className="gr-stat">
                <div className="k">Xato</div>
                <div className="v">{wrong}</div>
              </div>
              <div className="gr-stat">
                <div className="k">Progress</div>
                <div className="v">{progress}%</div>
              </div>
            </div>

            <div className="gr-row">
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
                <option value={45}>45s</option>
                <option value={60}>60s</option>
              </select>
            </div>

            <div className="gr-actions">
              {!running ? (
                <button className="btn btn-primary" onClick={start} disabled={base.length === 0}>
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

              <button className="btn btn-outline" onClick={loadQuestions} disabled={loading}>
                Savollarni yangilash
              </button>
            </div>
          </div>

          {/* RIGHT */}
          <div className="card gr-right" data-aos="fade-up" data-aos-delay="120">
            {!finished ? (
              <>
                {q ? (
                  <>
                    <div className="gr-q">
                      <div className="gr-q-top">
                        <span className="gr-num">{idx + 1}</span>
                        <span className="gr-tag">Sentence</span>
                      </div>
                      <h2>{renderSentenceWithBlank(q.sentence)}</h2>
                    </div>

                    <div className="gr-options">
                      {q.options.map((op, i) => {
                        const isCorrect = locked && i === q.correctIndex;
                        const isWrongPick = locked && picked === i && i !== q.correctIndex;

                        return (
                          <button
                            key={`${q.id}-${op}-${i}`}
                            className={`gr-opt ${isCorrect ? "ok" : ""} ${isWrongPick ? "no" : ""}`}
                            onClick={() => choose(i)}
                            disabled={!running || locked}
                          >
                            <span className="gr-letter">{String.fromCharCode(65 + i)}</span>
                            <span className="gr-op">{op}</span>
                          </button>
                        );
                      })}
                    </div>

                    {locked && (
                      <div className={`gr-feedback ${picked === q.correctIndex ? "ok" : "no"}`}>
                        {picked === q.correctIndex ? "✅ Correct!" : "❌ Wrong!"}
                        {q.rule ? <span className="gr-note"> {q.rule}</span> : null}
                      </div>
                    )}

                    <div className="gr-next">
                      <button className="btn btn-primary" onClick={next} disabled={!running || !locked}>
                        {idx === total - 1 ? "Yakunlash →" : "Keyingi →"}
                      </button>
                    </div>

                    {!running && timeLeft > 0 && (
                      <div className="gr-hint">
                        ▶️ “Boshlash”ni bosing. Variantni tanlang — keyingi savol avtomatik ochiladi.
                      </div>
                    )}
                  </>
                ) : (
                  <div className="gr-finish" data-aos="zoom-in">
                    <div className="gr-finish-title">📭 Savol yo‘q</div>
                    <div className="gr-finish-sub">
                      Hozircha savollar mavjud emas. Keyinroq “Yangilash”ni bosing.
                    </div>
                    <div className="gr-finish-actions">
                      <button className="btn btn-primary" onClick={loadQuestions} disabled={loading}>
                        Yangilash
                      </button>
                      <Link className="btn btn-outline" to="/games">
                        O‘yinlar
                      </Link>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="gr-finish" data-aos="zoom-in">
                <div className="gr-finish-title">🏁 Finish!</div>
                <div className="gr-finish-sub">
                  Ball: <b>{score}</b> • ✅ {correct} • ❌ {wrong}
                </div>
                <div className="gr-finish-actions">
                  <button className="btn btn-primary" onClick={start} disabled={base.length === 0}>
                    Yana o‘ynash
                  </button>
                  <Link className="btn btn-outline" to="/games">
                    O‘yinlar
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="gr-tip" data-aos="fade-up">
          💡 Maslahat: Vaqt kam bo‘lsa, oson savollarni tez ishlang — ball ko‘proq yig‘iladi.
        </div>
      </div>

      {token && (
        <AddGrammarQuestionModal
          open={openAdd}
          onClose={() => {
            setOpenAdd(false);
            loadQuestions();
          }}
          token={token}
          gameKey={gameKey}
        />
      )}
    </div>
  );
}