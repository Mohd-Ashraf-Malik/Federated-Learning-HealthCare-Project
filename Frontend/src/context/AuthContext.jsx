import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { apiRequest, clearSession, getStoredSession, saveSession } from "../services/api.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(() => getStoredSession());

  const login = useCallback(async (credentials) => {
    const response = await apiRequest("/api/v1/auth/login", {
      method: "POST",
      body: credentials
    });

    const nextSession = {
      user: response.data.user,
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken
    };

    saveSession(nextSession);
    setSession(nextSession);
    return nextSession;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (session?.accessToken) {
        await apiRequest("/api/v1/auth/logout", { method: "POST" });
      }
    } finally {
      clearSession();
      setSession(null);
    }
  }, [session?.accessToken]);

  const value = useMemo(
    () => ({
      user: session?.user || null,
      accessToken: session?.accessToken || "",
      refreshToken: session?.refreshToken || "",
      login,
      logout
    }),
    [session, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
