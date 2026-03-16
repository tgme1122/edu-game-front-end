import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import "../../styles/login.css"; // 🔥 login bilan bir xil style

function isEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function SignUpPage() {
  const nav = useNavigate();
  const { signup } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const canSubmit = useMemo(() => {
    if (!name.trim()) return false;
    if (!isEmail(email)) return false;
    if (password.length < 6) return false;
    if (password !== confirm) return false;
    return true;
  }, [name, email, password, confirm]);

  const submit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    if (!canSubmit || loading) return;

    setErr("");
    setLoading(true);

    try {
      await signup(name.trim(), email.trim().toLowerCase(), password);
      nav("/login");
    } catch (e: any) {
      setErr(
        e?.response?.data?.detail ??
        e?.response?.data?.message ??
        "Signup xatolik"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-head">
          <h2 className="login-title">Ro‘yxatdan o‘tish</h2>
          <p className="login-subtitle">
            Yangi account yarating
          </p>
        </div>

        <form onSubmit={submit} className="login-form">
          {err && <div className="login-error">{err}</div>}

          <label className="login-field">
            <span>Ism</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ismingiz"
            />
          </label>

          <label className="login-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@gmail.com"
            />
          </label>

          <label className="login-field">
            <span>Parol</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>

          <label className="login-field">
            <span>Parolni tasdiqlash</span>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
            />
          </label>

          <button
            className="login-btn"
            type="submit"
            disabled={!canSubmit || loading}
          >
            {loading ? "Yuborilmoqda..." : "Ro‘yxatdan o‘tish"}
          </button>

          <div className="login-footer">
            Account bormi?{" "}
            <Link className="login-link" to="/login">
              Kirish
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}