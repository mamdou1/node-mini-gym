import api from "./axios";
import type { Notification } from "../interfaces";

export const getAllNotification = async (): Promise<Notification[]> => {
  try {
    const response = await api.get("/notification/");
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

export const getNotificationById = async (
  id: string
): Promise<Notification[]> => {
  const response = await api.get(`/notification/${id}`);
  return response.data;
};

export const MarqueCommeLu = async (id: string): Promise<Notification> => {
  const response = await api.patch(`/notification/read/${id}`);
  return response.data;
};

export const DeleteNotification = async (id: string): Promise<void> => {
  await api.delete(`/notification/${id}`);
};
