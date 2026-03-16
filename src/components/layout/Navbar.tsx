import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../../styles/Navbar.css";
import { useAuth } from "../../features/auth/AuthContext";
import { toAbsoluteUrl } from "../../utils/media";

type Theme = "light" | "dark";

export default function Navbar() {
  const [theme, setTheme] = useState<Theme>("light");
  const { user, logout, loading } = useAuth();

  const isAdmin = !!user?.roles?.includes("admin");
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const nav = useNavigate();
  const location = useLocation();

  const initial = useMemo(() => (user?.name?.[0] || "U").toUpperCase(), [user?.name]);
  const avatarUrl = toAbsoluteUrl((user as any)?.avatar);
  const [imgBroken, setImgBroken] = useState(false);

  // user avatar o'zgarsa broken flag reset bo'lsin
  useEffect(() => setImgBroken(false), [avatarUrl]);

  // Init theme on mount
  useEffect(() => {
    const saved = localStorage.getItem("theme") as Theme | null;
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
      document.documentElement.dataset.theme = saved;
      return;
    }
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const initialTheme: Theme = prefersDark ? "dark" : "light";
    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
  };

  // Close dropdown on outside click / ESC
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const onLogout = async () => {
    setOpen(false);
    await logout();
    nav("/", { replace: true });
  };

  const goLogin = () => {
    const next = encodeURIComponent(location.pathname + location.search);
    nav(`/login?next=${next}`);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo">
          <span className="logo-badge">🎓</span>
          <span>Interaktiv-ta&apos;lim</span>
        </Link>

        <nav className="nav-links">
          <a href="#xususiyatlar">Xususiyatlar</a>
          <a href="#qanday-ishlaydi">Qanday ishlaydi</a>
          <a href="#izohlar">Izohlar</a>
          <a href="#aloqa">Aloqa</a>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            <span className="knob" />
          </button>

          {!loading && !user && (
            <button className="primary-btn" onClick={goLogin}>
              Sign in
            </button>
          )}

          {!loading && user && (
            <div className="user-menu" ref={menuRef}>
              <button
                type="button"
                className="user-btn"
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={open}
              >
                <span className="avatar">
                  {/* ✅ Avatar image */}
                  {avatarUrl && !imgBroken ? (
                    <img
                      src={avatarUrl}
                      alt="avatar"
                      className="avatar-img"
                      onError={() => setImgBroken(true)}
                    />
                  ) : (
                    initial
                  )}
                </span>

                <span className="user-meta">
                  <span className="user-name">{user.name}</span>
                  <span className="user-role">{isAdmin ? "Admin" : "User"}</span>
                </span>
                <span className={`chev ${open ? "open" : ""}`}>▾</span>
              </button>

              {open && (
                <div className="dropdown" role="menu">
                  <Link className="dd-item" to="/profile" onClick={() => setOpen(false)} role="menuitem">
                    👤 Profile  
                  </Link>

                  {isAdmin && (
                    <Link className="dd-item" to="/admin" onClick={() => setOpen(false)} role="menuitem">
                      🛠 Admin panel
                    </Link>
                  )}

                  <button className="dd-item danger" onClick={onLogout} role="menuitem">
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}