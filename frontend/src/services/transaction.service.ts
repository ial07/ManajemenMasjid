import api from "./api";
import { Transaction, PaginatedResponse } from "@/types";

export interface TransactionFilters {
  masjid_id?: number;
  transaction_type?: string;
  category_id?: number;
  start_date?: string;
  end_date?: string;
  per_page?: number;
  page?: number;
  limit?: number;
}

export const transactionService = {
  getAll: async (
    filters: TransactionFilters = {},
  ): Promise<PaginatedResponse<Transaction>> => {
    const { data } = await api.get("/transactions", { params: filters });
    return data;
  },

  getById: async (id: number): Promise<Transaction> => {
    const { data } = await api.get(`/transactions/${id}`);
    return data.data;
  },

  create: async (formData: FormData): Promise<Transaction> => {
    const { data } = await api.post("/transactions", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data;
  },

  update: async (id: number, formData: FormData): Promise<Transaction> => {
    formData.append("_method", "PUT");
    const { data } = await api.post(`/transactions/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/transactions/${id}`);
  },

  getSummary: async (
    masjidId?: number,
  ): Promise<{
    total_income: number;
    total_expense: number;
    balance: number;
    chart_data?: any[];
  }> => {
    const { data } = await api.get("/transactions/summary", {
      params: { masjid_id: masjidId },
    });
    return data.data;
  },
};
