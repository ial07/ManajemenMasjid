import api from "./api";
import { DashboardData, Category, User } from "@/types";

export const dashboardService = {
  getPublicDashboard: async (masjidId?: number): Promise<DashboardData> => {
    const params = masjidId ? { masjid_id: masjidId } : {};
    const { data } = await api.get("/dashboard", { params });
    return data;
  },
};

export const categoryService = {
  getAll: async (): Promise<Category[]> => {
    const { data } = await api.get("/categories");
    return data.data;
  },

  create: async (payload: {
    name: string;
    type: "income" | "expense";
  }): Promise<Category> => {
    const { data } = await api.post("/categories", payload);
    return data.data;
  },
};

export const userService = {
  getAll: async (): Promise<User[]> => {
    const { data } = await api.get("/users");
    return data.data;
  },

  create: async (payload: {
    name: string;
    email: string;
    password: string;
    role: string;
    masjid_id?: number;
  }): Promise<User> => {
    const { data } = await api.post("/users", payload);
    return data.data;
  },

  update: async (
    id: number,
    payload: Partial<{
      name: string;
      email: string;
      password: string;
      role: string;
      masjid_id: number;
    }>,
  ): Promise<User> => {
    const { data } = await api.put(`/users/${id}`, payload);
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};
