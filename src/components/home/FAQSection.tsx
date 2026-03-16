import { useState } from "react";
import { faq } from "../../data/faq";
import "../../styles/FAQSection.css";

export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="section">
      <div className="container">
        <div className="section-head" data-aos="fade-up">
          <h2>Ko‘p so‘raladigan savollar</h2>
          <p>Eng ko‘p beriladigan savollarga qisqa javoblar.</p>
        </div>

        <div className="faq">
          {faq.map((item, idx) => {
            const isOpen = open === idx;
            return (
              <div
                className="faq-item card"
                key={item.q}
                data-aos="fade-up"
                data-aos-delay={idx * 70}
              >
                <button
                  className="faq-q"
                  onClick={() => setOpen(isOpen ? null : idx)}
                >
                  <span>{item.q}</span>
                  <span className={`chev ${isOpen ? "open" : ""}`}>⌄</span>
                </button>

                {isOpen && <div className="faq-a">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
