/**
 * api/axios.ts
 *
 * Configuration de l'instance Axios pour les appels API
 * - Définition de l'URL de base via .env
 * - Timeout global pour les requêtes
 * - Intercepteur automatique du token JWT
 */

import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  timeout: 10000,
});

// Request interceptor : ajoute le token si present
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("accessToken");
  if (token && cfg.headers && typeof cfg.headers.set === "function") {
    cfg.headers.set("Authorization", `Bearer ${token}`);
  }
  return cfg;
});

export default api;
