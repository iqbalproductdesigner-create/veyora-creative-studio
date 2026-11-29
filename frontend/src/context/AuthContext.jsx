import { createContext, useContext, useEffect, useState } from "react";
import {
  clearAuthSession,
  formatApiErrorDetail,
  isVeyoraAdmin,
  restoreAuthUser,
  signInWithPassword,
  signOut,
} from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null=checking, false=guest, obj=logged in

  useEffect(() => {
    let active = true;
    restoreAuthUser()
      .then(async (restoredUser) => {
        const isAdmin = restoredUser && await isVeyoraAdmin();
        if (active) setUser(isAdmin ? restoredUser : false);
        if (restoredUser && !isAdmin) await signOut();
      })
      .catch(() => {
        clearAuthSession();
        if (active) setUser(false);
      });
    return () => { active = false; };
  }, []);

  const login = async (email, password) => {
    try {
      const session = await signInWithPassword(email.trim(), password);
      if (!(await isVeyoraAdmin())) {
        await signOut();
        return { ok: false, error: "Akun ini belum diberi akses admin." };
      }
      setUser(session.user);
      return { ok: true };
    } catch (e) {
      clearAuthSession();
      return { ok: false, error: formatApiErrorDetail(e) };
    }
  };

  const logout = () => {
    signOut().catch(() => clearAuthSession());
    setUser(false);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
