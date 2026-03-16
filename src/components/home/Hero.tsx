import "../../styles/Heero.css";

export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero-inner">
        <div className="hero-left" data-aos="fade-up">
          <div className="badge">🎉 50+ O‘qituvchilar safiga qo‘shiling</div>

          <h1>
            Ta&apos;lim jarayoni biz bilan
            <span> Interaktiv</span>
          </h1>

          <p>
            Interaktiv o‘yinlar, metodlar va o‘qitish vositalari — hammasi bir joyda.
            O‘rganish va o‘qitish uslubingizni boyiting.
          </p>

          <div className="hero-buttons">
            <button className="btn btn-primary">Hozir boshlash →</button>
            <button className="btn btn-outline">O‘yinlarni ko‘rish →</button>
          </div>
        </div>

        <div className="hero-right" data-aos="zoom-in">
          <div className="card hero-card">
            <h3>Bugungi tavsiya</h3>
            <p className="top-tag">TOP</p>
            <h2>So‘z qidiruv o‘yini</h2>
            <p>Harflardan so‘z topish — diqqat va lug‘atni kuchaytiradi.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
