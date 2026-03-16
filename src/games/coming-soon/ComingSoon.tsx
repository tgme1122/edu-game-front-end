import { Link } from "react-router-dom";
import "./ComingSoon.css";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <div className="section">
      <div className="container">
        <div className="cs card" data-aos="fade-up">
          <h1>{title}</h1>
          <p>Bu o‘yin hozircha tayyor emas. Tez orada qo‘shamiz ✅</p>
          <div className="cs-actions">
            <Link className="btn btn-outline" to="/games">← O‘yinlar</Link>
            <Link className="btn btn-primary" to="/play/soz-qidiruv">So‘z qidiruvni o‘ynash →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
