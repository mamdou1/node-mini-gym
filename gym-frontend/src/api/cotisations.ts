import api from "./axios";
import type { Cotisation } from "../interfaces";

export const getCotisations = async (): Promise<Cotisation[]> => {
  try {
    console.log("🟢 Appel API: GET /api/cotisation/");
    const response = await api.get("/cotisation/");
    console.log("✅ Réponse reçue:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("❌ Erreur détaillée getCotisations:");
    console.error("URL:", error.config?.url);
    console.error("Status:", error.response?.status);
    console.error("Data:", error.response?.data);
    console.error("Message:", error.message);
    throw error;
  }
};

export const getCotisationById = async (id: string): Promise<Cotisation> => {
  const response = await api.get(`/cotisation/${id}`);
  return response.data;
};

export const getCotisationsByUser = async (
  userId: string
): Promise<Cotisation[]> => {
  const response = await api.get(`/cotisation/user/${userId}`);
  return response.data;
};

export const createCotisation = async (
  payload: Partial<Cotisation>
): Promise<Cotisation> => {
  console.log("📤 Données envoyées au backend:", payload);
  try {
    const response = await api.post("/cotisation/", payload);
    console.log("✅ Réponse du backend:", response.data);
    return response.data.cotisation || response.data;
  } catch (error: any) {
    console.error("❌ Erreur API createCotisation:", error);
    console.error("❌ Détails de l'erreur:", error.response?.data);
    throw error;
  }
};

export const payerCotisation = async (
  id: string,
  montant: number
): Promise<Cotisation> => {
  const response = await api.patch(`/cotisation/payer/${id}`, { montant });
  return response.data.cotisation || response.data;
};
