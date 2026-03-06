import api from "./api";
import { User } from "@/types";

export const userService = {
  getAll: async (): Promise<User[]> => {
    const { data } = await api.get("/users");
    return data.data;
  },
  create: async (userData: any): Promise<User> => {
    const { data } = await api.post("/users", userData);
    return data.data;
  },
  update: async (id: number, userData: any): Promise<User> => {
    const { data } = await api.put(`/users/${id}`, userData);
    return data.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};
