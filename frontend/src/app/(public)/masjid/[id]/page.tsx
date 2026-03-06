"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { masjidService } from "@/services/masjid.service";
import { transactionService } from "@/services/transaction.service";
import { announcementService } from "@/services/announcement.service";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Link from "next/link";
import { timeAgo } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Landmark,
  MapPin,
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowLeft,
  CalendarDays,
  Share2,
  Activity,
  Heart,
  Megaphone,
  Target,
} from "lucide-react";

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
    month: "short",
    year: "numeric",
  });
}

export default function MasjidDetailPage() {
  const params = useParams();
  const id = Number(params.id);

  const { data: masjidResponse, isLoading: isLoadingMasjid } = useQuery({
    queryKey: ["masjid", id],
    queryFn: () => masjidService.getById(id),
    enabled: !!id,
  });

  const { data: transactions, isLoading: isLoadingTransactions } = useQuery({
    queryKey: ["masjid-transactions", id],
    queryFn: () => transactionService.getAll({ masjid_id: id, limit: 10 }),
    enabled: !!id,
  });

  const { data: announcementsData, isLoading: isLoadingAnn } = useQuery({
    queryKey: ["masjid-announcements", id],
    queryFn: () => announcementService.getAll(id, 1),
    enabled: !!id,
  });

  const isLoading = isLoadingMasjid || isLoadingTransactions || isLoadingAnn;
  const masjid = masjidResponse?.data;
  const summary = masjidResponse?.summary;
  const chartData = masjidResponse?.chart;
  const announcements = announcementsData?.data;

  // Mock Fundraising data
  const fundraising = {
    title: "Renovasi Atap & Plafon",
    target: 100000000,
    current: 45000000,
  };
  const fundraisingProgress = (fundraising.current / fundraising.target) * 100;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 pt-32 pb-24 space-y-8">
        <Skeleton className="h-6 w-32 mb-8 rounded-full" />
        <div className="glass-card rounded-3xl p-6 md:p-10 flex flex-col md:flex-row gap-8 animate-pulse-bg">
          <Skeleton className="h-24 w-24 md:h-32 md:w-32 rounded-3xl shrink-0" />
          <div className="space-y-4 flex-1">
            <Skeleton className="h-10 w-3/4 max-w-md rounded-xl" />
            <Skeleton className="h-5 w-1/2 max-w-sm rounded-lg" />
            <div className="flex gap-4 pt-4">
              <Skeleton className="h-12 w-32 rounded-xl" />
              <Skeleton className="h-12 w-32 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!masjid) {
    return (
      <div className="container mx-auto px-4 py-32 text-center animate-fade-in-up">
        <div className="max-w-md mx-auto glass-card rounded-3xl p-10">
          <Landmark className="h-20 w-20 mx-auto mb-6 text-muted-foreground opacity-30" />
          <h2 className="text-2xl font-bold mb-3">Masjid Tidak Ditemukan</h2>
          <p className="text-muted-foreground mb-8">
            Data masjid yang Anda cari tidak tersedia atau mungkin telah dihapus
            dari sistem.
          </p>
          <Link href="/masjid">
            <Button className="rounded-xl w-full h-12 bg-primary/10 text-primary hover:bg-primary/20">
              <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Jaringan Masjid
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 pt-28 pb-24 space-y-12 animate-fade-in-up">
      <Link
        href="/masjid"
        className="inline-flex items-center text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors group px-4 py-2 bg-muted/50 rounded-full w-fit"
      >
        <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
        Semua Masjid
      </Link>

      {/* Hero Header Card */}
      <div className="glass-card rounded-3xl overflow-hidden relative border-primary/20 shadow-soft">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 blur-[100px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/3" />
        <div className="p-6 md:p-10 relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
          <div className="flex h-28 w-28 md:h-36 md:w-36 items-center justify-center rounded-[2rem] bg-gradient-primary shadow-xl shadow-primary/30 text-primary-foreground shrink-0 transform hover:scale-105 hover:rotate-2 transition-transform duration-500">
            <Landmark className="h-14 w-14 md:h-16 md:w-16 opacity-95 drop-shadow-md" />
          </div>
          <div className="text-center md:text-left flex-1 w-full">
            <div className="flex flex-col md:flex-row md:items-center gap-3 mb-3 justify-center md:justify-start">
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
                {masjid.name}
              </h1>
              <Badge
                variant="outline"
                className="bg-primary/10 text-primary border-primary/30 self-center md:self-auto rounded-lg px-2 py-0.5 text-[10px] tracking-wider uppercase font-bold"
              >
                TERVERIFIKASI
              </Badge>
            </div>

            <p className="text-muted-foreground flex items-center justify-center md:justify-start gap-1.5 mb-8 text-sm md:text-base font-medium">
              <MapPin className="h-4 w-4 shrink-0 text-primary/70" />
              {masjid.address}
            </p>

            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-background/60 backdrop-blur-md border border-border/50 shadow-sm min-w-[220px]">
                <div className="p-2.5 bg-primary/10 rounded-xl text-primary shrink-0">
                  <Wallet className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-0.5">
                    Total Dana Umat
                  </p>
                  <p className="font-black text-xl md:text-2xl leading-none text-foreground font-mono tracking-tight">
                    {formatRupiah(summary?.balance || 0)}
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                className="h-full min-h-[72px] rounded-2xl aspect-square border-border/50 hover:bg-muted/50 hidden sm:flex flex-col gap-1 items-center justify-center"
                title="Bagikan Halaman"
              >
                <Share2 className="h-5 w-5 text-muted-foreground" />
                <span className="text-[9px] uppercase font-bold tracking-wider text-muted-foreground">
                  Share
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Quick Stats & Fundraising */}
        <div className="space-y-8">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card rounded-2xl p-5 border-green-500/20 shadow-sm shadow-green-500/5 hover:-translate-y-1 transition-transform">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 rounded-md bg-green-500/10 text-green-600">
                  <TrendingUp className="h-3.5 w-3.5" />
                </div>
                <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Infaq Bulan Ini
                </h3>
              </div>
              <p className="text-lg font-bold text-green-600 tracking-tight">
                {formatRupiah(summary?.total_income || 0)}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5 border-red-500/20 shadow-sm shadow-red-500/5 hover:-translate-y-1 transition-transform">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 rounded-md bg-red-500/10 text-red-500">
                  <TrendingDown className="h-3.5 w-3.5" />
                </div>
                <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Pengeluaran
                </h3>
              </div>
              <p className="text-lg font-bold text-red-500 tracking-tight">
                {formatRupiah(summary?.total_expense || 0)}
              </p>
            </div>
          </div>

          {/* Dedicated Fundraising Card */}
          <div className="bg-gradient-to-br from-primary/10 via-background to-background rounded-3xl p-6 border border-primary/20 shadow-soft relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Target className="h-32 w-32" />
            </div>

            <div className="flex items-center gap-2 mb-2 relative z-10">
              <Badge className="bg-primary/20 text-primary border-none hover:bg-primary/30 text-[9px] px-2 py-0.5">
                TERBARU
              </Badge>
              <span className="text-xs font-semibold text-muted-foreground">
                Program Sosial & Pembangunan
              </span>
            </div>

            <h3 className="text-xl font-bold mb-6 relative z-10">
              {fundraising.title}
            </h3>

            <div className="mt-4 relative z-10 space-y-3">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Terkumpul
                  </p>
                  <p className="text-lg font-bold text-primary leading-none">
                    {formatRupiah(fundraising.current)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Target
                  </p>
                  <p className="text-sm font-semibold text-muted-foreground leading-none">
                    {formatRupiah(fundraising.target)}
                  </p>
                </div>
              </div>
              <Progress
                value={fundraisingProgress}
                className="h-2.5 bg-primary/10"
              />
              <p className="text-xs text-right font-medium text-muted-foreground mt-2">
                {fundraisingProgress.toFixed(1)}% Tercapai
              </p>
            </div>

            <Button className="w-full mt-6 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm relative z-10">
              Ikut Berdonasi
            </Button>
          </div>

          {/* Announcements Minimal List */}
          <div className="glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-accent" /> Papan Informasi
              </h3>
            </div>

            <div className="space-y-4">
              {announcements && announcements.length > 0 ? (
                announcements.slice(0, 3).map((ann) => (
                  <div key={ann.id} className="group cursor-pointer">
                    <div className="flex items-center gap-2 mb-1">
                      <CalendarDays className="h-3.5 w-3.5 text-muted-foreground/50" />
                      <span className="text-[10px] font-semibold text-muted-foreground/80">
                        {formatDate(ann.publish_date)}
                      </span>
                    </div>
                    <p className="text-sm font-semibold group-hover:text-primary transition-colors line-clamp-2">
                      {ann.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Diumumkan oleh {ann.creator?.name || "Admin"}
                    </p>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-muted-foreground/70 bg-muted/20 rounded-xl border border-dashed border-border/50 text-xs font-medium">
                  Tidak ada pengumuman terbaru
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Area: Charts & Feed */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main Chart */}
          <div className="glass-card rounded-3xl p-6 md:p-8">
            <div className="mb-8">
              <h2 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" /> Riwayat Finansial
                Agregat
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Visualisasi transparansi arus kas masjid selama 6 bulan
                terakhir.
              </p>
            </div>

            {chartData && chartData.length > 0 ? (
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData.map((m: any) => ({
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
                      <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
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
                      <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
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
                      name="Pemasukan"
                      stroke="#16a34a"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorInc)"
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="expense"
                      name="Pengeluaran"
                      stroke="#ef4444"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorExp)"
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[320px] flex items-center justify-center bg-muted/20 border-2 border-dashed border-border/50 rounded-2xl">
                <div className="text-center text-muted-foreground">
                  <Activity className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm font-medium">
                    Data grafik belum tersedia
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Transparency Feed List */}
          <div className="glass-card rounded-3xl border-border/40 shadow-soft overflow-hidden">
            <div className="p-6 md:p-8 flex items-center justify-between border-b border-border/20">
              <div>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Heart className="h-5 w-5 text-accent" /> Log Transparansi
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Catatan donasi dan pengeluaran terkini
                </p>
              </div>
              <Button
                variant="ghost"
                className="hidden sm:flex text-sm hover:bg-muted/50 rounded-xl"
                asChild
              >
                <Link href={`/laporan?masjid=${id}`}>Lihat Buku Agregat</Link>
              </Button>
            </div>

            <div className="p-0">
              <div className="divide-y divide-border/20">
                {transactions?.data && transactions.data.length > 0 ? (
                  transactions.data.map((trx) => (
                    <div
                      key={trx.id}
                      className="p-5 md:px-8 hover:bg-muted/20 transition-colors flex gap-4 items-center"
                    >
                      <div
                        className={`h-10 w-10 md:h-12 md:w-12 shrink-0 rounded-2xl flex items-center justify-center shadow-sm ${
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
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4">
                          <p className="text-sm font-bold truncate text-foreground">
                            {trx.transaction_type === "income"
                              ? trx.donor?.is_anonymous
                                ? "Hamba Allah"
                                : trx.donor?.name || "Donatur Umum"
                              : trx.category?.name || "Pengeluaran"}
                          </p>
                          <span
                            className={`text-sm md:text-base font-black whitespace-nowrap font-mono tracking-tight ${
                              trx.transaction_type === "income"
                                ? "text-green-600"
                                : "text-red-500"
                            }`}
                          >
                            {trx.transaction_type === "income" ? "+" : "-"}
                            {formatRupiah(Number(trx.amount))}
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mt-1.5">
                          {trx.description && (
                            <p className="text-xs text-muted-foreground line-clamp-1 flex-1">
                              {trx.description}
                            </p>
                          )}
                          <span className="text-[10px] font-semibold text-muted-foreground/60 whitespace-nowrap">
                            {timeAgo(trx.transaction_date)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-muted-foreground">
                    <Heart className="h-10 w-10 mx-auto mb-3 opacity-20" />
                    <p className="text-sm font-medium">
                      Belum ada aktivitas tercatat bulan ini
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4 bg-muted/10">
                <Link
                  href={`/laporan?masjid=${id}`}
                  className="block sm:hidden"
                >
                  <Button
                    variant="ghost"
                    className="w-full justify-center text-sm font-medium hover:text-primary rounded-xl h-12"
                  >
                    Buka Buku Laporan
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
