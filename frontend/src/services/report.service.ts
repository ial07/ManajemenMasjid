import api from "./api";
import { MonthlyReport } from "@/types";

export const reportService = {
  getAll: async (masjidId?: number): Promise<MonthlyReport[]> => {
    const { data } = await api.get("/reports", {
      params: { masjid_id: masjidId },
    });
    return data.data;
  },

  getMonthly: async (
    masjidId: number,
    month: number,
    year: number,
  ): Promise<MonthlyReport> => {
    const { data } = await api.get("/reports/monthly", {
      params: { masjid_id: masjidId, month, year },
    });
    return data.data;
  },

  publish: async (
    masjidId: number,
    month: number,
    year: number,
  ): Promise<MonthlyReport> => {
    const { data } = await api.post("/reports/publish", {
      masjid_id: masjidId,
      month,
      year,
    });
    return data.data;
  },
};
