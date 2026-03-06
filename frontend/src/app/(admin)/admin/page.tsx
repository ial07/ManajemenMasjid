"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { dashboardService } from "@/services/dashboard.service";
import { transactionService } from "@/services/transaction.service";
import { userService } from "@/services/user.service";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Users,
  Landmark,
  ArrowRight,
  Activity,
  CalendarDays,
} from "lucide-react";
import Link from "next/link";
import { timeAgo } from "@/lib/utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function AdminDashboardPage() {
  const { user } = useAuth();

  const masjidId = user?.role === "admin_desa" ? undefined : user?.masjid_id;
  const isAdminDesa = user?.role === "admin_desa";

  const { data: dashboard, isLoading: isLoadingDash } = useQuery({
    queryKey: ["admin-dashboard", masjidId],
    queryFn: () => dashboardService.getPublicDashboard(masjidId || undefined),
  });

  const { data: globalSummary, isLoading: isLoadingSummary } = useQuery({
    queryKey: ["admin-global-summary", masjidId],
    queryFn: () => transactionService.getSummary(masjidId || undefined),
  });

  const { data: latestTransactions, isLoading: isLoadingTrx } = useQuery({
    queryKey: ["admin-latest-transactions", masjidId],
    queryFn: () =>
      transactionService.getAll({ limit: 5, masjid_id: masjidId || undefined }),
  });

  const { data: usersData, isLoading: isLoadingUsers } = useQuery({
    queryKey: ["admin-users-count"],
    queryFn: userService.getAll,
    enabled: isAdminDesa,
  });

  const isLoading =
    isLoadingDash ||
    isLoadingSummary ||
    isLoadingTrx ||
    (isAdminDesa && isLoadingUsers);

  // Derive charts
  const chartData =
    globalSummary?.chart_data
      ?.map((m: any) => ({
        month:
          [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
          ][m.month - 1] || m.month,
        income: parseFloat(m.total_income),
        expense: parseFloat(m.total_expense),
      }))
      .reverse() || [];

  const totalAdminMasjidCount = usersData
    ? usersData.filter((u) => u.role === "admin_masjid").length
    : 0;

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in-up pb-20 md:pb-0">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {isAdminDesa ? "Village Dashboard" : "Mosque Dashboard"}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            {isAdminDesa
              ? "System-wide overview of all registered mosques and financials."
              : "Financial statistics and recent activity for your mosque."}
          </p>
        </div>
      </div>

      {isAdminDesa ? (
        // ADMIN DESA CARDS
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="glass-card rounded-3xl p-5 sm:p-6 border-accent/20 bg-background/60 shadow-sm relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-accent/10 rounded-full blur-2xl group-hover:bg-accent/20 transition-all" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <h3 className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-widest leading-tight">
                Total Mosques
              </h3>
              <div className="p-1.5 sm:p-2 rounded-xl bg-accent/10 text-accent">
                <Landmark className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </div>
            <div className="relative z-10">
              {isLoading ? (
                <Skeleton className="h-8 w-16 mb-2" />
              ) : (
                <p className="text-2xl sm:text-3xl font-black text-foreground font-mono tracking-tight mb-1">
                  {dashboard?.total_masjid || 0}
                </p>
              )}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border-blue-500/20 bg-background/60 shadow-sm relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <h3 className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-widest leading-tight">
                Admin Masjid
              </h3>
              <div className="p-1.5 sm:p-2 rounded-xl bg-blue-500/10 text-blue-500">
                <Users className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </div>
            <div className="relative z-10">
              {isLoading ? (
                <Skeleton className="h-8 w-16 mb-2" />
              ) : (
                <p className="text-2xl sm:text-3xl font-black text-foreground font-mono tracking-tight mb-1">
                  {totalAdminMasjidCount}
                </p>
              )}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border-amber-500/20 bg-background/60 shadow-sm relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <h3 className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-widest leading-tight">
                Transactions
              </h3>
              <div className="p-1.5 sm:p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <Activity className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </div>
            <div className="relative z-10">
              {isLoading ? (
                <Skeleton className="h-8 w-16 mb-2" />
              ) : (
                <p className="text-2xl sm:text-3xl font-black text-foreground font-mono tracking-tight mb-1">
                  {dashboard?.total_transactions_this_month || 0}
                </p>
              )}
              <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                This Month
              </p>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border-primary/20 bg-background/60 shadow-sm relative overflow-hidden group border-2">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <h3 className="text-[10px] sm:text-xs font-bold text-primary uppercase tracking-widest leading-tight">
                Village Balance
              </h3>
              <div className="p-1.5 sm:p-2 rounded-xl bg-primary/10 text-primary">
                <Wallet className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </div>
            <div className="relative z-10">
              {isLoading ? (
                <Skeleton className="h-8 w-32 mb-2" />
              ) : (
                <p className="text-xl sm:text-2xl font-black text-foreground font-mono tracking-tight mb-1 truncate">
                  {formatRupiah(dashboard?.summary?.balance || 0)}
                </p>
              )}
              <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                Total Accumulation
              </p>
            </div>
          </div>
        </div>
      ) : (
        // ADMIN MASJID CARDS
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <div className="glass-card rounded-3xl p-6 border-primary/20 bg-background/60 shadow-sm relative overflow-hidden group sm:col-span-3 lg:col-span-1">
            <div className="absolute -right-4 -top-4 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                Mosque Balance
              </h3>
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <Wallet className="h-5 w-5" />
              </div>
            </div>
            <div className="relative z-10 mt-4">
              {isLoading ? (
                <Skeleton className="h-10 w-40 mb-2" />
              ) : (
                <p className="text-4xl font-black text-foreground font-mono tracking-tight mb-1 truncate">
                  {formatRupiah(dashboard?.summary?.balance || 0)}
                </p>
              )}
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-2">
                Current Total Liquid Assets
              </p>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border-green-500/20 bg-background/60 shadow-sm relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-500/10 rounded-full blur-2xl group-hover:bg-green-500/20 transition-all" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <h3 className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-widest leading-tight">
                Monthly Income
              </h3>
              <div className="p-1.5 sm:p-2 rounded-xl bg-green-500/10 text-green-600">
                <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </div>
            <div className="relative z-10 mt-2">
              {isLoading ? (
                <Skeleton className="h-8 w-24 mb-2" />
              ) : (
                <p className="text-2xl font-black text-green-600 font-mono tracking-tight mb-1 truncate">
                  {formatRupiah(dashboard?.summary?.total_income || 0)}
                </p>
              )}
              <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mt-1">
                Record for this month
              </p>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border-red-500/20 bg-background/60 shadow-sm relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-500/10 rounded-full blur-2xl group-hover:bg-red-500/20 transition-all" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <h3 className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-widest leading-tight">
                Monthly Expense
              </h3>
              <div className="p-1.5 sm:p-2 rounded-xl bg-red-500/10 text-red-500">
                <TrendingDown className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </div>
            <div className="relative z-10 mt-2">
              {isLoading ? (
                <Skeleton className="h-8 w-24 mb-2" />
              ) : (
                <p className="text-2xl font-black text-red-500 font-mono tracking-tight mb-1 truncate">
                  {formatRupiah(dashboard?.summary?.total_expense || 0)}
                </p>
              )}
              <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mt-1">
                Record for this month
              </p>
            </div>
          </div>
        </div>
      )}

      {/* LOWER SECTION */}
      <div
        className={`grid gap-6 grid-cols-1 ${isAdminDesa ? "lg:grid-cols-3" : ""}`}
      >
        {/* Chart Column (Only for Admin Desa) */}
        {isAdminDesa && (
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card rounded-3xl p-6 md:p-8 border-border/40 shadow-soft h-full flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" /> Income vs
                    Expense
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    6-month village aggregate trends
                  </p>
                </div>
              </div>

              <div className="flex-1 w-full min-h-[300px]">
                {isLoadingSummary ? (
                  <Skeleton className="w-full h-full rounded-2xl" />
                ) : chartData && chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="colorInc"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#16a34a"
                            stopOpacity={0.4}
                          />
                          <stop
                            offset="95%"
                            stopColor="#16a34a"
                            stopOpacity={0}
                          />
                        </linearGradient>
                        <linearGradient
                          id="colorExp"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#ef4444"
                            stopOpacity={0.4}
                          />
                          <stop
                            offset="95%"
                            stopColor="#ef4444"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="hsl(var(--border))"
                        opacity={0.5}
                      />
                      <XAxis
                        dataKey="month"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        dy={10}
                      />
                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `Rp${value / 1000}k`}
                        dx={-10}
                      />
                      <Tooltip
                        formatter={(value: number) => [
                          formatRupiah(value),
                          undefined,
                        ]}
                        contentStyle={{
                          backgroundColor: "rgba(var(--background), 0.9)",
                          backdropFilter: "blur(10px)",
                          borderColor: "hsl(var(--border))",
                          borderRadius: "12px",
                          boxShadow: "0 10px 40px -10px rgba(0,0,0,0.1)",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="income"
                        name="Income"
                        stroke="#16a34a"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorInc)"
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="expense"
                        name="Expense"
                        stroke="#ef4444"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorExp)"
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full flex items-center justify-center border-2 border-dashed border-border/50 rounded-2xl bg-muted/10">
                    <div className="text-center text-muted-foreground">
                      <Activity className="h-8 w-8 mx-auto mb-2 opacity-30" />
                      <p className="text-sm font-medium">No analytics data</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Recent Transactions List */}
        <div className="space-y-6">
          <div className="glass-card rounded-3xl border-border/40 shadow-soft h-[500px] flex flex-col overflow-hidden">
            <div className="p-6 border-b border-border/20 flex items-center justify-between bg-muted/5">
              <h2 className="text-lg font-bold">
                {isAdminDesa ? "Mosque Activity" : "Recent Transactions"}
              </h2>
              <Link href="/admin/transaksi">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 rounded-lg text-xs hover:bg-muted text-muted-foreground hover:text-foreground"
                >
                  View All <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>

            <div className="flex-1 overflow-y-auto w-full p-0">
              <div className="divide-y divide-border/20">
                {isLoadingTrx ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-4 flex gap-3">
                      <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
                      <div className="space-y-2 flex-1 pt-1">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))
                ) : latestTransactions?.data?.length ? (
                  latestTransactions.data.map((trx) => (
                    <div
                      key={trx.id}
                      className="p-5 flex items-start gap-4 hover:bg-muted/30 transition-colors group"
                    >
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${trx.transaction_type === "income" ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-500"}`}
                      >
                        {trx.transaction_type === "income" ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 pt-0.5">
                        <div className="flex justify-between items-start gap-1">
                          <p className="text-sm font-bold truncate text-foreground group-hover:text-primary transition-colors">
                            {trx.category?.name || "Kategori Umum"}
                          </p>
                          <span
                            className={`text-sm font-bold font-mono tracking-tight whitespace-nowrap ${trx.transaction_type === "income" ? "text-green-600" : "text-red-500"}`}
                          >
                            {trx.transaction_type === "income" ? "+" : "-"}
                            {formatRupiah(Number(trx.amount))}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {trx.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/80">
                            {trx.masjid?.name}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-border" />
                          <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60">
                            {timeAgo(trx.transaction_date)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-muted-foreground">
                    <CalendarDays className="h-8 w-8 mx-auto mb-3 opacity-20" />
                    <p className="text-sm font-medium">
                      No transactions recorded yet
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
