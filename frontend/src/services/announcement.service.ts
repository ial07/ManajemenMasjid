import api from "./api";
import { Announcement, PaginatedResponse } from "@/types";

export const announcementService = {
  getAll: async (
    masjidId?: number,
    page = 1,
  ): Promise<PaginatedResponse<Announcement>> => {
    const { data } = await api.get("/announcements", {
      params: { masjid_id: masjidId, page },
    });
    return data;
  },

  create: async (payload: {
    masjid_id: number;
    title: string;
    content: string;
    publish_date: string;
  }): Promise<Announcement> => {
    const { data } = await api.post("/announcements", payload);
    return data.data;
  },

  update: async (
    id: number,
    payload: Partial<{ title: string; content: string; publish_date: string }>,
  ): Promise<Announcement> => {
    const { data } = await api.put(`/announcements/${id}`, payload);
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/announcements/${id}`);
  },
};
