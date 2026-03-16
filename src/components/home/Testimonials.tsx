import { testimonials } from "../../data/testimonials";
import "../../styles/TestImonials.css";

export default function Testimonials() {
  return (
    <section id="izohlar" className="section">
      <div className="container">
        <div className="section-head" data-aos="fade-up">
          <h2>Ustozlar nima deydi?</h2>
          <p>Platformadan foydalangan o‘qituvchilarning fikrlari.</p>
        </div>

        <div className="test-grid">
          {testimonials.map((t, i) => (
            <div
              className="test-card card"
              key={t.name}
              data-aos="fade-up"
              data-aos-delay={i * 120}
            >
              <p className="test-text">“{t.text}”</p>
              <div className="test-user">
                <div className="avatar">{t.name[0]}</div>
                <div>
                  <div className="name">{t.name}</div>
                  <div className="role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
