import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";
import { useState } from "react";
import "../styles/login.css";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();

  const next = params.get("next") || "/games";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      await login(email, password);
      nav(next, { replace: true });
    } catch (e: any) {
      setErr(e?.response?.data?.detail || "Login xato");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-head">
          <h2 className="login-title">Kirish</h2>
          <p className="login-subtitle">Hisobingizga kiring va davom eting</p>
        </div>

        <form onSubmit={submit} className="login-form">
          <label className="login-field">
            <span>Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="example@gmail.com" required />
          </label>

          <label className="login-field">
            <span>Password</span>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••" required />
          </label>

          {err && <div className="login-error">{err}</div>}

          <button className="login-btn" disabled={loading}>
            {loading ? <span className="login-spinner" /> : null}
            {loading ? "Kutilmoqda..." : "Kirish"}
          </button>

          <div className="login-footer">
            <span className="muted">Account yo‘qmi?</span>
            <Link className="login-link" to={`signup`}>
              Ro‘yxatdan o‘tish
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}