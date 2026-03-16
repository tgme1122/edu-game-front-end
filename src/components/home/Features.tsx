import "../../styles/features.css";

const items = [
  { icon: "🎮", title: "Ta’limiy o‘yinlar", desc: "O‘rganishni qiziqarli qiladigan o‘yinlar." },
  { icon: "🧠", title: "Metodik yondashuv", desc: "Ustozlar uchun tayyor metodlar va g‘oyalar." },
  { icon: "📊", title: "Statistika", desc: "Foydalanishlar, daraja va natijalarni ko‘rish." },
  { icon: "📱", title: "Mobil mos", desc: "Telefon, planshet va kompyuterda chiroyli ko‘rinadi." },
];

export default function Features() {
  return (
    <section id="xususiyatlar" className="section">
      <div className="container">
        <div className="section-head" data-aos="fade-up">
          <h2>Platforma xususiyatlari</h2>
          <p>Zamonaviy o‘qituvchilar va o‘quvchilar uchun interaktiv vositalar to‘plami.</p>
        </div>

        <div className="features-grid">
          {items.map((f, i) => (
            <div
              className="features-card card"
              key={f.title}
              data-aos="fade-up"
              data-aos-delay={i * 90}
            >
              <div className="features-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
