import api from "./axios";
import type { Revenu } from "../interfaces";

export const getRevenus = async (): Promise<Revenu[]> => {
  const response = await api.get("/revenu/");
  return response.data;
};

export const getTotalRevenus = async (): Promise<{ totalRevenu: number }> => {
  const response = await api.get("/revenu/revenu-total");
  return response.data;
};

export const getRevenusById = async (id: string): Promise<Revenu[]> => {
  const response = await api.get(`/revenu/${id}`);
  return response.data;
};

export const createRevenu = async (
  payload: Partial<Revenu>
): Promise<Revenu> => {
  console.log("📤 Données envoyées au backend:", payload);
  try {
    const response = await api.post("/revenu/", payload);
    console.log("✅ Réponse du backend:", response.data);
    return response.data.revenu || response.data;
  } catch (error: any) {
    console.error("❌ Erreur API createRevenu:", error);
    console.error("❌ Détails de l'erreur:", error.response?.data);
    throw error;
  }
};

export const updateRevenu = async (
  payload: Partial<Revenu>,
  id: string
): Promise<Revenu> => {
  const response = await api.put(`/revenu/${id}`, payload);
  return response.data.revenu || response.data;
};

export const deleteRevenu = async (id: string): Promise<void> => {
  await api.delete(`/revenu/${id}`);
};
