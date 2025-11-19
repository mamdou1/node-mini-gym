import api from "./axios";
import type { CreateAbonnementPayload, Abonnement } from "../interfaces";

export const getAllAbonnement = async (): Promise<Abonnement[]> => {
  const response = await api.get("/abonnement");
  return response.data;
};

export const getTotalAbonnement = async (): Promise<{
  totalAbonnements: number;
}> => {
  const response = await api.get("/abonnement/abonnement-total");
  return response.data;
};

export const createAbonnement = async (
  payload: CreateAbonnementPayload
): Promise<{ message: string; abonnement: Abonnement }> => {
  console.log("📤 Données envoyées au backend:", payload);
  try {
    const response = await api.post("/abonnement/ajouter", payload);
    console.log("✅ Réponse du backend:", response.data);
    // CORRECTION: Le backend renvoie directement l'abonnement maintenant
    return response.data;
  } catch (error: any) {
    console.error("❌ Erreur API createAbonnement:", error);
    console.error("❌ Détails de l'erreur:", error.response?.data);
    throw error;
  }
};

export const getAbonnementById = async (id: string): Promise<Abonnement> => {
  const response = await api.get(`/abonnement/${id}`);
  return response.data;
};

export const renewAbonnement = async (
  id: string,
  payload: Partial<Abonnement>
) => {
  const response = await api.put(`/abonnement/renouvellement/${id}`, payload);
  return response.data.abonnement || response.data;
};

export const deleteAbonnement = async (id: string): Promise<void> => {
  await api.delete(`/abonnement/${id}`);
};

export const pauseAbonnement = async (id: string) => {
  const response = await api.patch(`/abonnement/pause/${id}`);
  return response.data;
};

export const reprendreAbonnement = async (id: string) => {
  const response = await api.patch(`/abonnement/reprendre/${id}`);
  return response.data;
};

export const resilierAbonnement = async (id: string) => {
  const response = await api.patch(`/abonnement/resilier/${id}`);
  return response.data;
};
