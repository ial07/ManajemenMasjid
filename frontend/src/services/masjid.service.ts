import api from "./api";
import { Masjid, ChartData } from "@/types";

export const masjidService = {
  getAll: async (): Promise<Masjid[]> => {
    const { data } = await api.get("/masjids");
    return data.data;
  },

  getById: async (
    id: number,
  ): Promise<{
    data: Masjid;
    summary: { total_income: number; total_expense: number; balance: number };
    chart: ChartData[];
  }> => {
    const { data } = await api.get(`/masjids/${id}`);
    return data;
  },

  create: async (formData: FormData): Promise<Masjid> => {
    const { data } = await api.post("/masjids", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data;
  },

  update: async (id: number, formData: FormData): Promise<Masjid> => {
    formData.append("_method", "PUT");
    const { data } = await api.post(`/masjids/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/masjids/${id}`);
  },
};
