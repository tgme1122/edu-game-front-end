import "../../styles/HowItWorks.css";

const steps = [
  { n: "01", title: "O‘yinni tanlang", desc: "Fan va sinf bo‘yicha mos o‘yinni toping." },
  { n: "02", title: "Qoidani ko‘ring", desc: "Qanday o‘ynalishini 1 daqiqada tushunasiz." },
  { n: "03", title: "Darsda qo‘llang", desc: "O‘quvchilar bilan interaktiv tarzda ishlating." },
];

export default function HowItWorks() {
  return (
    <section id="qanday-ishlaydi" className="section">
      <div className="container">
        <div className="section-head" data-aos="fade-up">
          <h2>Qanday ishlaydi?</h2>
          <p>Oddiy 3 qadam — va darslaringiz jonlanadi.</p>
        </div>

        <div className="steps-grid">
          {steps.map((s, i) => (
            <div
              className="step card"
              key={s.n}
              data-aos="fade-up"
              data-aos-delay={i * 110}
            >
              <div className="step-num">{s.n}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
