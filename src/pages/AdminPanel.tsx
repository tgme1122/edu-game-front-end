import { useState } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

type Tab = "users" | "content" | "settings";

export default function AdminPanel() {
  const [tab, setTab] = useState<Tab>("users");

  return (
    <div>
      <Navbar />
      <main style={{ paddingTop: 92 }}>
        <div className="container" style={{ maxWidth: 1100 }}>
          <h2>Admin Panel</h2>

          <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
            <button onClick={() => setTab("users")}>Users</button>
            <button onClick={() => setTab("content")}>Content</button>
            <button onClick={() => setTab("settings")}>Settings</button>
          </div>

          <div style={{ marginTop: 16 }}>
            {tab === "users" && <UsersAdmin />}
            {tab === "content" && <ContentAdmin />}
            {tab === "settings" && <SettingsAdmin />}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function UsersAdmin() {
  return (
    <div style={{ padding: 16, borderRadius: 16, background: "rgba(255,255,255,0.08)" }}>
      <h3>Users (CRUD)</h3>
      <p>Bu yerda users list + create/update/delete bo‘ladi.</p>
    </div>
  );
}

function ContentAdmin() {
  return (
    <div style={{ padding: 16, borderRadius: 16, background: "rgba(255,255,255,0.08)" }}>
      <h3>Content</h3>
      <p>Bu yerda kurslar/o‘yinlar/categories kabi kontentni boshqarish bo‘ladi.</p>
    </div>
  );
}

function SettingsAdmin() {
  return (
    <div style={{ padding: 16, borderRadius: 16, background: "rgba(255,255,255,0.08)" }}>
      <h3>Settings</h3>
      <p>Umumiy sozlamalar.</p>
    </div>
  );
}