import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getMe } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [notice, setNotice] = useState(null);

  async function refreshMe() {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const me = await getMe();
      setUser(me);
      setNotice(null);
    } catch (error) {
      setUser(null);
      setNotice({
        type: "info",
        message: "Impossible de charger le profil. Mode invite actif.",
      });
    } finally {
      setLoading(false);
    }
  }

  function login(newToken) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    refreshMe();
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      notice,
      login,
      logout,
      refreshMe,
      clearNotice: () => setNotice(null),
      setNotice,
    }),
    [token, user, loading, notice]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
