import "../../styles/Footer.css";

export default function Footer() {
  return (
    <footer id="aloqa" className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">🎓</div>
          <div>
            <div className="footer-title">Interaktiv-ta'lim</div>
            <div className="footer-sub">Ta’limiy o‘yinlar platformasi</div>
          </div>
        </div>

        <div className="footer-links">
          <a href="#xususiyatlar">Xususiyatlar</a>
          <a href="#qanday-ishlaydi">Qanday ishlaydi</a>
          <a href="#izohlar">Izohlar</a>
        </div>

        <div className="footer-copy">
          <div>© 2026. Barcha huquqlar himoyalangan.</div>
          <div className="footer-mini">Made with ❤️</div>
        </div>
      </div>
    </footer>
  );
}
