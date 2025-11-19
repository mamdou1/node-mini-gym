import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";
import type { User } from "../interfaces";
import type { InscriptionPayload } from "../interfaces";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
  inscription: (data: InscriptionPayload) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setloading] = useState<boolean>(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
    setloading(false);
  }, []);

  const login = async (telephone: string, password: string) => {
    const res = await api.post("/auth/connexion", { telephone, password });
    const { accessToken } = res.data;
    localStorage.setItem("accessToken", accessToken);
    // récupérer user connecté via /user/me
    const me = await api.get("/user/me");
    setUser(me.data);
    localStorage.setItem("user", JSON.stringify(me.data));
  };

  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    setUser(null);
  };

  const inscription = async (data: InscriptionPayload) => {
    try {
      const res = await api.post("/auth", data);
      console.log("✅ Inscription réussie :", res.data);
    } catch (error: any) {
      console.error("❌ Erreur d'inscription :", error.response?.data || error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, inscription }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth doit être utilisé doit dans un AuthProvider");
  return context;
};
