import api from "./api";
import { AuthResponse, LoginCredentials, User } from "@/types";

export const authService = {
  getCsrfCookie: async (): Promise<any> => {
    // The csrf endpoint is not under /api
    return api.get("/sanctum/csrf-cookie", {
      baseURL:
        process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") ||
        "http://localhost:8000",
    });
  },

  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    await authService.getCsrfCookie();
    const { data } = await api.post("/login", credentials);
    return data;
  },

  logout: async (): Promise<void> => {
    await api.post("/logout");
  },

  getProfile: async (): Promise<User> => {
    const { data } = await api.get("/profile");
    return data.user;
  },
};
