import api from "./axios";
import type { Modes_paiement } from "../interfaces";

export const createModePaiement = async (payload: {
  nom: string;
}): Promise<{ message: string; mode: Modes_paiement }> => {
  const response = await api.post("/mode-paiement/", payload);
  return response.data;
};

export const getModePaiement = async (): Promise<{
  modes: Modes_paiement[];
}> => {
  const response = await api.get("/mode-paiement/");
  return response.data;
};

export const getByIdModePaiement = async (
  id: string
): Promise<{ mode: Modes_paiement }> => {
  const response = await api.get(`/mode-paiement/${id}`);
  return response.data;
};
