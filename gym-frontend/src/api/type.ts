import api from "./axios";
import type { Type } from "../interfaces";

export const createType = async (payload: {
  nom: string;
}): Promise<{ message: string; type: Type }> => {
  const response = await api.post("/type/", payload);
  return response.data;
};

export const getType = async (): Promise<{ type: Type[] }> => {
  const response = await api.get("/type/");
  return response.data;
};
