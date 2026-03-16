import { useEffect, useMemo, useRef, useState } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import "../styles/Profile.css";
import { useAuth } from "../features/auth/AuthContext";
import * as profileApi from "../features/profile/profileApi";
import { toAbsoluteUrl } from "../utils/media";

type Toast = { type: "ok" | "err"; msg: string } | null;

export default function Profile() {
  const { user, setUser, refreshMe } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<Toast>(null);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    setName(user?.name || "");
    setEmail(user?.email || "");
  }, [user?.name, user?.email]);

  const initial = useMemo(() => (user?.name?.[0] || "U").toUpperCase(), [user?.name]);

  const avatarUrl = toAbsoluteUrl((user as any)?.avatar);

  const showOk = (msg: string) => setToast({ type: "ok", msg });
  const showErr = (msg: string) => setToast({ type: "err", msg });

  const onPickAvatar = () => fileRef.current?.click();

  const onFileChange = async (f?: File | null) => {
  if (!f) return;

  const url = URL.createObjectURL(f);
  setAvatarPreview(url);

  try {
    setUploading(true);
    setToast(null);

    const updated = await profileApi.uploadAvatar(f);
    setUser(updated);

    // ✅ previewni tozalaymiz (real avatar ko'rinsin)
    URL.revokeObjectURL(url);
    setAvatarPreview(null);

    showOk("Avatar yangilandi ✅");
  } catch (e: any) {
    showErr(e?.response?.data?.detail || "Avatar yuklashda xato");
  } finally {
    setUploading(false);
  }
};

  const onSave = async () => {
    setToast(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) return showErr("Ism kamida 2 ta belgidan iborat bo‘lsin");
    if (!cleanEmail.includes("@")) return showErr("Email noto‘g‘ri ko‘rinadi");

    try {
      setSaving(true);
      const updated = await profileApi.updateMe({ name: cleanName, email: cleanEmail });
      setUser(updated);
      showOk("Profil saqlandi ✅");

      // xohlasangiz backenddagi /users/me ni qayta sync
      await refreshMe();
    } catch (e: any) {
      showErr(e?.response?.data?.detail || "Saqlashda xato");
    } finally {
      setSaving(false);
    }
  };

  const onResetPreview = () => {
    setAvatarPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div>
      <Navbar />

      <main className="profile-wrap">
        <div className="container" style={{ maxWidth: 1100 }}>
          <div className="profile-head">
            <div>
              <div className="h-title">Profil</div>
              <div className="muted">Hisobingizni boshqaring</div>
            </div>
          </div>

          <div className="profile-grid">
            {/* Left card: avatar + quick info */}
            <section className="card-glass card-pad">
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div className="avatar-big">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar preview" />
                  ) : avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" />
                  ) : (
                    <div className="avatar-initial">{initial}</div>
                  )}
                </div>

                <div>
                  <div style={{ fontWeight: 900, color: "var(--text)", fontSize: 16 }}>
                    {user?.name}
                  </div>
                  <div className="muted" style={{ fontSize: 13 }}>
                    {user?.email}
                  </div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                    Role: {user?.roles?.join(", ") || "user"}
                  </div>
                </div>
              </div>

              <div className="btn-row">
                <button className="btn btn-primary" onClick={onPickAvatar} disabled={uploading}>
                  {uploading ? "Yuklanmoqda..." : "Avatar yuklash"}
                </button>

                {avatarPreview && (
                  <button className="btn" onClick={onResetPreview}>
                    Preview bekor
                  </button>
                )}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => onFileChange(e.target.files?.[0])}
              />

              <div className="note">
                Tavsiya: kvadrat rasm (png/jpg), 1–2MB atrofida.
              </div>

              {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
            </section>

            {/* Right card: edit form */}
            <section className="card-glass card-pad">
              <div className="h-title">Ma’lumotlarni tahrirlash</div>
              <div className="muted" style={{ marginTop: 6 }}>
                Ism va emailni yangilang
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Ism (Name)</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ismingiz" />
                </div>

                <div className="field">
                  <label>Email</label>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
                </div>

                <div className="btn-row">
                  <button className="btn btn-primary" onClick={onSave} disabled={saving}>
                    {saving ? "Saqlanmoqda..." : "Saqlash"}
                  </button>
                </div>

                <div className="note">
                  Xavfsizlik uchun parol o‘zgartirishni ham qo‘shamiz (keyingi bosqichda).
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}