import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setPasswordFromAuthLink } from "../../lib/api";

export default function AdminSetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (password.length < 8) return setError("Password minimal 8 karakter.");
    if (password !== confirm) return setError("Konfirmasi password belum cocok.");
    setLoading(true);
    try {
      await setPasswordFromAuthLink(password);
      navigate("/admin/login", { replace: true, state: { message: "Password berhasil dibuat. Silakan masuk." } });
    } catch (e) {
      setError(e.response?.data?.msg || e.response?.data?.message || e.message || "Tautan tidak dapat digunakan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", background: "#080D10", display: "grid", placeItems: "center", padding: 20, fontFamily: "sans-serif" }}>
      <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 380, padding: 32, background: "#121417", border: "1px solid #23262B", borderRadius: 16 }}>
        <h1 style={{ color: "white", textAlign: "center", letterSpacing: 2 }}>VEYORA</h1>
        <p style={{ color: "#A3AAB4", textAlign: "center", fontSize: 13 }}>Buat password untuk akun admin</p>
        {error && <p role="alert" style={{ color: "#FCA5A5", fontSize: 13 }}>{error}</p>}
        <label style={{ display: "block", color: "#A3AAB4", fontSize: 12, margin: "18px 0 6px" }} htmlFor="new-password">Password baru</label>
        <input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 12, background: "#080D10", color: "white", border: "1px solid #23262B", borderRadius: 8 }} />
        <label style={{ display: "block", color: "#A3AAB4", fontSize: 12, margin: "14px 0 6px" }} htmlFor="confirm-password">Ulangi password</label>
        <input id="confirm-password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 12, background: "#080D10", color: "white", border: "1px solid #23262B", borderRadius: 8 }} />
        <button disabled={loading} style={{ width: "100%", marginTop: 20, padding: 12, border: 0, borderRadius: 8, background: "#5C6773", color: "white", fontWeight: 700, cursor: loading ? "wait" : "pointer" }}>{loading ? "Menyimpan…" : "Simpan password"}</button>
      </form>
    </main>
  );
}
