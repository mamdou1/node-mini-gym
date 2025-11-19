import api from "./axios";
import type { Depense } from "../interfaces";

export const getDepense = async (): Promise<Depense[]> => {
  try {
    const response = await api.get("/depense/");
    return response.data;
  } catch (err: any) {
    console.error("❌ Erreur détaillée getDepense:");
    console.error("URL:", err.config?.url);
    console.error("Status:", err.response?.status);
    console.error("Data:", err.response?.data);
    console.error("Message:", err.message);
    throw err;
  }
};

export const getTotalDepense = async (): Promise<{ totalDepenses: number }> => {
  try {
    const response = await api.get("/depense/depense-total");
    return response.data;
  } catch (err: any) {
    console.error("❌ Erreur détaillée getDepense:");
    console.error("URL:", err.config?.url);
    console.error("Status:", err.response?.status);
    console.error("Data:", err.response?.data);
    console.error("Message:", err.message);
    throw err;
  }
};

export const getDepenseById = async (id: string): Promise<Depense[]> => {
  try {
    const response = await api.get(`/depense/${id}`);
    return response.data;
  } catch (err: any) {
    console.error("Erreur lors du getById sur depense: ", err.message);
    throw err;
  }
};

export const createDepense = async (
  payload: Partial<Depense>
): Promise<{ message: string; depense: Depense }> => {
  const response = await api.post("/depense/", payload);
  return response.data;
};

export const updateDepense = async (
  id: string,
  payload: Partial<Depense>
): Promise<Depense> => {
  const response = await api.put(`/depense/${id}`, payload);
  return response.data;
};

export const deleteDepense = async (id: string): Promise<void> => {
  await api.delete(`/depense/${id}`);
};
