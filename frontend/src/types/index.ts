export interface Masjid {
  id: number;
  name: string;
  type: "masjid" | "mushola";
  address: string | null;
  description: string | null;
  image: string | null;
  balance?: number;
  total_income?: number;
  total_expense?: number;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin_desa" | "admin_masjid";
  masjid_id: number | null;
  masjid?: Masjid;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  type: "income" | "expense";
}

export interface Donor {
  id: number;
  name: string;
  phone: string | null;
  is_anonymous: boolean;
}

export interface Transaction {
  id: number;
  masjid_id: number;
  category_id: number;
  donor_id: number | null;
  amount: string;
  transaction_type: "income" | "expense";
  payment_method: string | null;
  description: string | null;
  proof_file: string | null;
  transaction_date: string;
  created_by: number;
  masjid?: Masjid;
  category?: Category;
  donor?: Donor;
  creator?: User;
  created_at: string;
}

export interface Announcement {
  id: number;
  masjid_id: number;
  title: string;
  content: string;
  publish_date: string;
  created_by: number;
  masjid?: Masjid;
  creator?: User;
  created_at: string;
}

export interface MonthlyReport {
  id: number;
  masjid_id: number;
  month: number;
  year: number;
  total_income: string;
  total_expense: string;
  ending_balance: string;
  status: "draft" | "published";
  masjid?: Masjid;
}

export interface DashboardData {
  summary: {
    total_income: number;
    total_expense: number;
    balance: number;
  };
  total_masjid: number;
  total_transactions_this_month: number;
  latest_announcements: Announcement[];
}

export interface ChartData {
  month: number;
  income: number;
  expense: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}
