import { Link, useParams } from "react-router-dom";
import { games } from "../data/games";
import "../styles/GameDetail.css";

export default function GameDetail() {
  const { slug } = useParams();
  const game = games.find((g) => g.slug === slug);

  if (!game) {
    return (
      <div className="section">
        <div className="container">
          <h2>O‘yin topilmadi</h2>
          <Link className="btn btn-outline" to="/games">← Orqaga</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container">
        <div className="gd-top" data-aos="fade-up">
          <Link className="btn btn-outline" to="/games">← O‘yinlar</Link>
          <div className="gd-pills">
            <span className="gd-pill">{game.subject}</span>
            <span className="gd-pill green">{game.level}</span>
            <span className="gd-pill gray">Sinf: {game.grade}</span>
          </div>
        </div>

        <div className="gd-hero card" data-aos="fade-up">
          <div>
            <h1 className="gd-title">{game.title}</h1>
            <p className="gd-desc">{game.description}</p>

            <div className="gd-meta">
              <div className="gd-meta-item">👥 {game.players}+ foydalanish</div>
              <div className="gd-meta-item">🎯 Daraja: {game.level}</div>
            </div>

            {game.status === "ready" ? (
              <Link className="btn btn-primary" to={`/play/${game.slug}`}>
                O‘yinni boshlash →
              </Link>
            ) : (
              <div className="gd-soon">
                Bu o‘yin tez kunda qo‘shiladi. Hozircha “So‘z qidiruv”ni sinab ko‘r.
              </div>
            )}
          </div>

          <div className="gd-box">
            <div className="gd-box-h">Qisqa qoida</div>
            <ul className="gd-ul">
              <li>So‘zlarni gorizontal/vertikal/diagonal toping</li>
              <li>Sichqoncha bilan chiziq bo‘ylab belgilang</li>
              <li>Topilgan so‘zlar rangda saqlanadi</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
