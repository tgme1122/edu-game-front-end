import { Link } from "react-router-dom";
import { games } from "../../data/games";
import "../../styles/populargames.css";

export default function PopularGames() {
  return (
    <section className="section">
      <div className="container">
        <div className="popular-head" data-aos="fade-up">
          <div>
            <h2 className="popular-title">Sevimli o‘yinlar</h2>
            <p className="popular-sub">
              Eng ko‘p ishlatiladigan o‘yinlar — darsni jonlantirish uchun.
            </p>
          </div>

          <Link className="btn btn-outline" to="/games">
            Barchasini ko‘rish →
          </Link>
        </div>

        <div className="popular-grid">
          {games.slice(0, 6).map((g, i) => (
            <Link
              to={`/games/${g.slug}`}
              className="popular-card card"
              key={g.id}
              data-aos="fade-up"
              data-aos-delay={i * 70}
            >
              <div className="popular-top">
                <div className="badge-subject">{g.subject}</div>
                <div className="badge-level">{g.level}</div>
              </div>

              <h3>{g.title}</h3>
              <p>{g.description}</p>

              <div className="popular-meta">
                <span>🎒 Sinf: {g.grade}</span>
                <span>👥 {g.players}+ foydalanish</span>
              </div>

              <div className="popular-cta">
                <span className="cta-text">Foydalanish</span>
                <span className="cta-arrow">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
