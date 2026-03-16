import "../../styles/CTA.css";

export default function CTA() {
  return (
    <section className="section">
      <div className="container">
        <div className="cta card" data-aos="zoom-in">
          <div>
            <h2>Darsni bugunroq jonlantiramiz 🚀</h2>
            <p>
              O‘yinlar va metodlar to‘plamini sinab ko‘ring. Keyin xohlasangiz
              admin panel va backend ulab ketamiz.
            </p>
          </div>

          <div className="cta-actions">
            <button className="btn btn-primary">Bepul boshlash</button>
            <button className="btn btn-outline">Demo ko‘rish</button>
          </div>
        </div>
      </div>
    </section>
  );
}
