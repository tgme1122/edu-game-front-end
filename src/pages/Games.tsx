import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { games, type GameLevel, type GameSubject } from "../data/games";
import "../styles/Games.css";

const subjects: (GameSubject | "Barchasi")[] = ["Barchasi", "Ona tili", "Matematika", "Ingliz tili", "Biologiya"];
const levels: (GameLevel | "Barchasi")[] = ["Barchasi", "Oddiy", "O‘rta", "Murakkab"];

export default function Games() {
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState<(GameSubject | "Barchasi")>("Barchasi");
  const [level, setLevel] = useState<(GameLevel | "Barchasi")>("Barchasi");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return games.filter((g) => {
      const okQ = !s || `${g.title} ${g.description}`.toLowerCase().includes(s);
      const okSub = subject === "Barchasi" || g.subject === subject;
      const okLvl = level === "Barchasi" || g.level === level;
      return okQ && okSub && okLvl;
    });
  }, [q, subject, level]);

  return (
    <div className="section">
      <div className="container">
        <div className="games-header" data-aos="fade-up">
          <div>
            <h1 className="games-title">Barcha o‘yinlar</h1>
            <p className="games-sub">Fan, sinf va daraja bo‘yicha mos o‘yinlarni tanlang.</p>
          </div>
          <Link to="/" className="btn btn-outline">← Bosh sahifa</Link>
        </div>

        <div className="games-filters card" data-aos="fade-up">
          <input
            className="games-search"
            placeholder="Qidirish: masalan 'so‘z', 'math'..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />

          <select className="games-select" value={subject} onChange={(e) => setSubject(e.target.value as any)}>
            {subjects.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>

          <select className="games-select" value={level} onChange={(e) => setLevel(e.target.value as any)}>
            {levels.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>

        <div className="games-grid">
          {filtered.map((g, i) => (
            <Link
              key={g.id}
              to={`/games/${g.slug}`}
              className={`games-card card ${g.status === "soon" ? "soon" : ""}`}
              data-aos="fade-up"
              data-aos-delay={i * 60}
            >
              <div className="games-top">
                <div className="pill">{g.subject}</div>
                <div className="pill green">{g.level}</div>
              </div>

              <h3 className="games-h">{g.title}</h3>
              <p className="games-p">{g.description}</p>

              <div className="games-meta">
                <span>🎒 Sinf: {g.grade}</span>
                <span>👥 {g.players}+ foydalanish</span>
              </div>

              <div className="games-bottom">
                <span className="use">Foydalanish</span>
                <span className="arr">→</span>
              </div>

              {g.status === "soon" && <div className="badge-soon">Tez kunda</div>}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
