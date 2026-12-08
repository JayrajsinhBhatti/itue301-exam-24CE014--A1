import { createContext, useState } from "react";

export const AuthContext = createContext(null);

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("medislot_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("medislot_token"));
  const [user, setUser] = useState(getStoredUser);

  const role = user?.role || null;

  const login = (userData, authToken) => {
    localStorage.setItem("medislot_token", authToken);
    localStorage.setItem("medislot_user", JSON.stringify(userData));
    setToken(authToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("medislot_token");
    localStorage.removeItem("medislot_user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
