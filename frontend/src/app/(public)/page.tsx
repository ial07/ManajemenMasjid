"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard.service";
import { transactionService } from "@/services/transaction.service";
import { DashboardData } from "@/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Landmark,
  TrendingUp,
  TrendingDown,
  Wallet,
  CalendarDays,
  Megaphone,
  ArrowRight,
  Activity,
  Heart,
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

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function HomePage() {
  const { data: dashboard, isLoading: isLoadingDash } = useQuery<DashboardData>(
    {
      queryKey: ["dashboard"],
      queryFn: () => dashboardService.getPublicDashboard(),
    },
  );

  const { data: globalSummary, isLoading: isLoadingSummary } = useQuery({
    queryKey: ["global-summary"],
    queryFn: () => transactionService.getSummary(),
  });

  const { data: latestTransactions, isLoading: isLoadingTrx } = useQuery({
    queryKey: ["global-transactions"],
    queryFn: () => transactionService.getAll({ limit: 6 }),
  });

  const isLoading = isLoadingDash || isLoadingSummary || isLoadingTrx;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden flex flex-col items-center justify-center text-center px-4">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 animate-fade-in-up">
          <Badge
            variant="outline"
            className="mb-6 py-1.5 px-4 bg-background/50 backdrop-blur-md border-primary/30 text-primary uppercase tracking-widest text-[10px] sm:text-xs"
          >
            Platform Terbuka & Akuntabel
          </Badge>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl mx-auto leading-[1.1]">
            Transparansi Keuangan <br className="hidden md:block" />
            <span className="text-gradient">Masjid Desa Sambirejo</span>
          </h1>

          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Masyarakat dapat melihat laporan infaq, pengeluaran, dan progres
            pembangunan di seluruh masjid desa secara real-time dan terbuka.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/masjid">
              <Button
                size="lg"
                className="rounded-full px-8 h-14 text-base bg-gradient-primary shadow-lg shadow-primary/20 hover:scale-105 transition-all"
              >
                Mulai Eksplorasi
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/laporan">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full px-8 h-14 text-base glass-card border-border/50 hover:bg-muted/50 transition-all"
              >
                Lihat Laporan Bulanan
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Modern Stats Configuration */}
      <section className="container mx-auto px-4 relative z-20 -mt-8 md:-mt-16 mb-24">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="glass-card rounded-3xl p-6 md:p-8 animate-pulse-bg"
              >
                <Skeleton className="h-10 w-10 rounded-full mb-4" />
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-32" />
              </div>
            ))
          ) : (
            <>
              {/* Saldo Seluruh Masjid */}
              <div className="glass-card rounded-3xl p-5 md:p-8 animate-fade-in-up group relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all" />
                <div className="h-10 w-10 md:h-12 md:w-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 text-primary">
                  <Wallet className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <p className="text-xs md:text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">
                  Total Dana Umat
                </p>
                <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                  {formatRupiah(dashboard?.summary?.balance || 0)}
                </h3>
              </div>

              {/* Total Pemasukan */}
              <div className="glass-card rounded-3xl p-5 md:p-8 animate-fade-in-up delay-100 group relative overflow-hidden border-green-500/20">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-500/10 rounded-full blur-2xl group-hover:bg-green-500/20 transition-all" />
                <div className="h-10 w-10 md:h-12 md:w-12 rounded-2xl bg-green-500/10 flex items-center justify-center mb-4 text-green-600">
                  <TrendingUp className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <p className="text-xs md:text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">
                  Infaq Bulan Ini
                </p>
                <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-green-600">
                  {formatRupiah(dashboard?.summary?.total_income || 0)}
                </h3>
              </div>

              {/* Total Pengeluaran */}
              <div className="glass-card rounded-3xl p-5 md:p-8 animate-fade-in-up delay-200 group relative overflow-hidden border-destructive/20">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-destructive/10 rounded-full blur-2xl group-hover:bg-destructive/20 transition-all" />
                <div className="h-10 w-10 md:h-12 md:w-12 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4 text-destructive">
                  <TrendingDown className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <p className="text-xs md:text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">
                  Pengeluaran Bulan Ini
                </p>
                <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-destructive">
                  {formatRupiah(dashboard?.summary?.total_expense || 0)}
                </h3>
              </div>

              {/* Total Masjid */}
              <div className="glass-card rounded-3xl p-5 md:p-8 animate-fade-in-up delay-300 group relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-accent/10 rounded-full blur-2xl group-hover:bg-accent/20 transition-all" />
                <div className="h-10 w-10 md:h-12 md:w-12 rounded-2xl bg-accent/10 flex items-center justify-center mb-4 text-accent-foreground">
                  <Landmark className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <p className="text-xs md:text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">
                  Masjid Terdaftar
                </p>
                <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-baseline gap-2">
                  {dashboard?.total_masjid || 0}{" "}
                  <span className="text-xs md:text-sm font-normal text-muted-foreground">
                    Lokasi
                  </span>
                </h3>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Main Content Grid: Charts & Feed */}
      <section className="container mx-auto px-4 mb-24">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Charts Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-4 gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
                  <Activity className="h-6 w-6 text-primary" /> Analitik
                  Keuangan
                </h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Tren pemasukan dan pengeluaran agregat 6 bulan terakhir
                </p>
              </div>
            </div>

            <Card className="glass-card rounded-3xl border-border/40 shadow-soft overflow-hidden">
              <CardContent className="p-6 md:p-8">
                {isLoadingSummary ? (
                  <div className="h-[350px] w-full flex items-center justify-center">
                    <Skeleton className="w-full h-full rounded-2xl" />
                  </div>
                ) : globalSummary?.chart_data?.length ? (
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={globalSummary.chart_data.map((m: any) => ({
                          ...m,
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
                        }))}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id="colorIncome"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#16a34a"
                              stopOpacity={0.3}
                            />
                            <stop
                              offset="95%"
                              stopColor="#16a34a"
                              stopOpacity={0}
                            />
                          </linearGradient>
                          <linearGradient
                            id="colorExpense"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#ef4444"
                              stopOpacity={0.3}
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
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          dy={10}
                        />
                        <YAxis
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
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
                            border: "1px solid rgba(255,255,255,0.1)",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="income"
                          name="Pemasukan"
                          stroke="#16a34a"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#colorIncome)"
                          activeDot={{ r: 6, strokeWidth: 0 }}
                        />
                        <Area
                          type="monotone"
                          dataKey="expense"
                          name="Pengeluaran"
                          stroke="#ef4444"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#colorExpense)"
                          activeDot={{ r: 6, strokeWidth: 0 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[350px] flex items-center justify-center border-dashed border-2 border-border/50 rounded-2xl">
                    <p className="text-muted-foreground flex flex-col items-center gap-2">
                      <Activity className="h-8 w-8 opacity-20" />
                      Data grafik belum tersedia
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Transparency Feed Column */}
          <div className="space-y-6">
            <div className="flex flex-col justify-end h-full">
              <div className="mb-4">
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
                  <Heart className="h-6 w-6 text-accent" /> Feed Transparansi
                </h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Aktivitas donasi & pengeluaran terkini
                </p>
              </div>

              <Card className="glass-card rounded-3xl border-border/40 shadow-soft overflow-hidden h-full">
                <CardContent className="p-0">
                  <div className="divide-y divide-border/20">
                    {isLoadingTrx ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="p-5 flex gap-4">
                          <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                          <div className="space-y-2 flex-1">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                          </div>
                        </div>
                      ))
                    ) : latestTransactions?.data?.length ? (
                      latestTransactions.data.map((trx) => (
                        <div
                          key={trx.id}
                          className="p-5 hover:bg-muted/30 transition-colors flex gap-4 relative group"
                        >
                          <div
                            className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center shadow-sm ${
                              trx.transaction_type === "income"
                                ? "bg-green-500/10 text-green-600"
                                : "bg-red-500/10 text-red-500"
                            }`}
                          >
                            {trx.transaction_type === "income" ? (
                              <TrendingUp className="h-5 w-5" />
                            ) : (
                              <TrendingDown className="h-5 w-5" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                              <p className="text-sm font-semibold truncate pr-4 text-foreground">
                                {trx.transaction_type === "income"
                                  ? trx.donor?.is_anonymous
                                    ? "Hamba Allah"
                                    : trx.donor?.name || "Donatur Umum"
                                  : trx.category?.name || "Pengeluaran"}
                              </p>
                              <span
                                className={`text-sm font-bold whitespace-nowrap ${
                                  trx.transaction_type === "income"
                                    ? "text-green-600"
                                    : "text-red-500"
                                }`}
                              >
                                {trx.transaction_type === "income" ? "+" : "-"}
                                {formatRupiah(Number(trx.amount))}
                              </span>
                            </div>
                            <div className="flex flex-col gap-0.5">
                              {trx.description && (
                                <p className="text-xs text-muted-foreground line-clamp-1">
                                  {trx.description}
                                </p>
                              )}
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[10px] font-medium text-muted-foreground/80 uppercase tracking-widest">
                                  {trx.masjid?.name}
                                </span>
                                <span className="w-1 h-1 rounded-full bg-border" />
                                <span className="text-[10px] text-muted-foreground/60">
                                  {timeAgo(trx.transaction_date)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-10 text-center text-muted-foreground flex flex-col items-center">
                        <Heart className="h-10 w-10 opacity-20 mb-3" />
                        <p>Belum ada rincian aktivitas</p>
                      </div>
                    )}
                  </div>

                  {latestTransactions?.data &&
                    latestTransactions.data.length > 0 && (
                      <div className="p-4 bg-muted/10 border-t border-border/20">
                        <Link href="/laporan">
                          <Button
                            variant="ghost"
                            className="w-full justify-center text-sm font-medium hover:text-primary rounded-xl h-10"
                          >
                            Lihat Seluruh Aktivitas
                          </Button>
                        </Link>
                      </div>
                    )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Announcements Section */}
      <section className="container mx-auto px-4 mb-24">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
          <div className="text-center sm:text-left">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              Informasi & Pengumuman
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Berita terkini seputar kegiatan masjid dan pembangunan
            </p>
          </div>
          <Link href="/pengumuman">
            <Button
              variant="outline"
              className="rounded-full glass-card hover:bg-muted/50 transition-colors"
            >
              Lihat Arsip <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoadingDash ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="glass-card rounded-3xl p-6 md:p-8 animate-pulse-bg"
              >
                <Skeleton className="h-5 w-3/4 mb-3" />
                <Skeleton className="h-4 w-1/2 mb-6" />
                <Skeleton className="h-20 w-full rounded-xl" />
              </div>
            ))
          ) : dashboard?.latest_announcements?.length ? (
            dashboard.latest_announcements.map((ann, idx) => (
              <div
                key={ann.id}
                className="glass-card rounded-3xl p-6 md:p-8 group hover:-translate-y-2 transition-transform duration-300 relative overflow-hidden"
                style={{ animationDelay: `${idx * 150}ms` }}
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Megaphone className="h-24 w-24 text-primary" />
                </div>

                <div className="relative z-10 w-full h-full flex flex-col">
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <Badge
                      variant="secondary"
                      className="bg-primary/10 text-primary border-none rounded-md px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider"
                    >
                      TERBARU
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center font-medium">
                      <CalendarDays className="mr-1.5 h-3.5 w-3.5" />
                      {formatDate(ann.publish_date)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold mb-3 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {ann.title}
                  </h3>

                  <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-grow">
                    {ann.content}
                  </p>

                  {ann.masjid && (
                    <div className="pt-4 border-t border-border/40 mt-auto flex items-center gap-2">
                      <div className="h-6 w-6 rounded-md bg-muted flex items-center justify-center text-muted-foreground">
                        <Landmark className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-xs font-semibold">
                        {ann.masjid.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-16 text-center text-muted-foreground glass-card rounded-3xl border-dashed">
              <Megaphone className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p className="text-sm font-medium">
                Belum ada pengumuman disiarkan
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
