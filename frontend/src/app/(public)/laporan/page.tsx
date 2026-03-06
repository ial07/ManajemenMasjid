"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { transactionService } from "@/services/transaction.service";
import { masjidService } from "@/services/masjid.service";
import { dashboardService } from "@/services/dashboard.service";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  Search,
  Calendar as CalendarIcon,
  Download,
  TrendingUp,
  TrendingDown,
  FileText,
  MapPin,
  Heart,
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

export default function LaporanPage() {
  const [masjidId, setMasjidId] = useState<string>("all");
  const [transactionType, setTransactionType] = useState<string>("all");
  // const [categoryId, setCategoryId] = useState<string>("all");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const { data: masjids } = useQuery({
    queryKey: ["masjids"],
    queryFn: () => masjidService.getAll(),
  });

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["transactions", masjidId, transactionType, startDate, endDate],
    queryFn: () =>
      transactionService.getAll({
        masjid_id: masjidId !== "all" ? Number(masjidId) : undefined,
        transaction_type:
          transactionType !== "all" ? transactionType : undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        per_page: 50,
      }),
  });

  const { data: summary } = useQuery({
    queryKey: ["summary", masjidId],
    queryFn: () =>
      transactionService.getSummary(
        masjidId !== "all" ? Number(masjidId) : undefined,
      ),
  });

  return (
    <div className="container mx-auto px-4 pt-32 pb-24 md:pt-40 animate-fade-in-up">
      <div className="max-w-3xl mx-auto text-center mb-16">
        <Badge
          variant="outline"
          className="mb-6 py-1.5 px-4 bg-primary/5 border-primary/20 text-primary uppercase tracking-widest text-[10px] sm:text-xs"
        >
          Buku Tabungan Umat
        </Badge>
        <h1 className="text-3xl md:text-5xl font-extrabold mb-6 tracking-tight text-foreground">
          Buku Laporan Finansial
        </h1>
        <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
          Arsip transparansi seluruh riwayat pemasukan dan pengeluaran dana umat
          yang dapat diakses oleh publik.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-12">
        <div className="glass-card rounded-3xl p-6 md:p-8 animate-fade-in-up group relative overflow-hidden border-primary/20 bg-background/60">
          <div className="absolute -right-4 -top-4 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all" />
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary">
              <Wallet className="h-6 w-6" />
            </div>
            <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase">
              Akumulasi Saldo
            </h3>
          </div>
          <p className="text-3xl md:text-4xl font-black text-foreground relative z-10 font-mono tracking-tight">
            {formatRupiah(summary?.balance || 0)}
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 md:p-8 animate-fade-in-up delay-100 group relative overflow-hidden border-green-500/20 bg-background/60">
          <div className="absolute -right-4 -top-4 w-32 h-32 bg-green-500/10 rounded-full blur-3xl group-hover:bg-green-500/20 transition-all" />
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="p-3 rounded-2xl bg-green-500/10 text-green-600">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase">
              Total Pemasukan
            </h3>
          </div>
          <p className="text-3xl md:text-4xl font-black text-green-600 relative z-10 font-mono tracking-tight">
            {formatRupiah(summary?.total_income || 0)}
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 md:p-8 animate-fade-in-up delay-200 group relative overflow-hidden border-red-500/20 bg-background/60">
          <div className="absolute -right-4 -top-4 w-32 h-32 bg-red-500/10 rounded-full blur-3xl group-hover:bg-red-500/20 transition-all" />
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="p-3 rounded-2xl bg-red-500/10 text-red-500">
              <TrendingDown className="h-6 w-6" />
            </div>
            <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase">
              Total Pengeluaran
            </h3>
          </div>
          <p className="text-3xl md:text-4xl font-black text-red-500 relative z-10 font-mono tracking-tight">
            {formatRupiah(summary?.total_expense || 0)}
          </p>
        </div>
      </div>

      {/* Main Ledger Section */}
      <div className="glass-card rounded-3xl border-border/40 shadow-soft overflow-hidden animate-fade-in-up delay-300">
        {/* Filters Header */}
        <div className="p-6 md:p-8 border-b border-border/30 bg-muted/10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
            <div>
              <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
                <FileText className="h-6 w-6 text-primary" /> Rincian Transaksi
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Gunakan filter untuk mencari data spesifik.
              </p>
            </div>
            <Button
              variant="outline"
              className="h-10 px-6 rounded-xl border-border/50 bg-background shadow-sm w-full md:w-auto hover:bg-muted"
              onClick={() => window.print()}
            >
              <Download className="mr-2 h-4 w-4" /> Cetak Laporan PDF
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                Lokasi Masjid
              </label>
              <Select value={masjidId} onValueChange={setMasjidId}>
                <SelectTrigger className="h-11 rounded-xl bg-background border-border/50">
                  <SelectValue placeholder="Semua Masjid" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all">🌐 Semua Layanan Masjid</SelectItem>
                  {masjids?.map((m) => (
                    <SelectItem key={m.id} value={m.id.toString()}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                Tipe Mutasi
              </label>
              <Select
                value={transactionType}
                onValueChange={setTransactionType}
              >
                <SelectTrigger className="h-11 rounded-xl bg-background border-border/50">
                  <SelectValue placeholder="Semua Jenis" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all">Semua Jenis</SelectItem>
                  <SelectItem value="income">
                    Pemasukan (Infaq/Sedekah)
                  </SelectItem>
                  <SelectItem value="expense">
                    Pengeluaran (Operasional)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                Dari Tanggal
              </label>
              <Input
                type="date"
                className="h-11 rounded-xl bg-background border-border/50"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                Sampai Tanggal
              </label>
              <Input
                type="date"
                className="h-11 rounded-xl bg-background border-border/50"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Data Presentation */}
        <div className="p-0">
          {/* Desktop Table View */}
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/30 bg-muted/5">
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Waktu
                  </th>
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Lokasi / Kategori
                  </th>
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Deskripsi
                  </th>
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider text-right">
                    Nominal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td className="py-4 px-6">
                        <Skeleton className="h-4 w-24" />
                      </td>
                      <td className="py-4 px-6">
                        <Skeleton className="h-4 w-32 mb-1" />
                        <Skeleton className="h-3 w-20" />
                      </td>
                      <td className="py-4 px-6">
                        <Skeleton className="h-4 w-48" />
                      </td>
                      <td className="py-4 px-6">
                        <Skeleton className="h-4 w-24 ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : transactions?.data?.length ? (
                  transactions.data.map((trx) => (
                    <tr
                      key={trx.id}
                      className="hover:bg-muted/10 transition-colors"
                    >
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                          {formatDate(trx.transaction_date)}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-semibold">
                            {trx.masjid?.name}
                          </span>
                          <Badge
                            variant="outline"
                            className={`w-fit text-[10px] px-2 py-0 border-none ${
                              trx.transaction_type === "income"
                                ? "bg-green-500/10 text-green-600"
                                : "bg-red-500/10 text-red-500"
                            }`}
                          >
                            {trx.category?.name}
                          </Badge>
                        </div>
                      </td>
                      <td className="py-4 px-6 max-w-sm">
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {trx.description || "-"}
                        </p>
                        {trx.transaction_type === "income" && trx.donor && (
                          <p className="text-xs font-semibold mt-1">
                            Oleh:{" "}
                            {trx.donor.is_anonymous
                              ? "Hamba Allah"
                              : trx.donor.name}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <span
                          className={`text-base font-bold font-mono tracking-tight ${
                            trx.transaction_type === "income"
                              ? "text-green-600"
                              : "text-red-500"
                          }`}
                        >
                          {trx.transaction_type === "income" ? "+" : "-"}
                          {formatRupiah(Number(trx.amount))}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-16 text-center">
                      <Search className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground font-medium">
                        Tidak ada data transaksi yang sesuai filter.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-border/20">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="p-4 space-y-3">
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-1/4" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))
            ) : transactions?.data?.length ? (
              transactions.data.map((trx) => (
                <div
                  key={trx.id}
                  className="p-5 hover:bg-muted/10 transition-colors"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                          trx.transaction_type === "income"
                            ? "bg-green-500/10 text-green-600"
                            : "bg-red-500/10 text-red-500"
                        }`}
                      >
                        {trx.transaction_type === "income" ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-muted-foreground">
                          {formatDate(trx.transaction_date)}
                        </p>
                        <p className="text-sm font-semibold leading-tight">
                          {trx.category?.name || "Kategori Umum"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-black font-mono tracking-tight ${
                        trx.transaction_type === "income"
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      {trx.transaction_type === "income" ? "+" : "-"}
                      {formatRupiah(Number(trx.amount))}
                    </span>
                  </div>

                  <div className="bg-background/50 rounded-lg p-3 border border-border/30">
                    <div className="flex items-center gap-1.5 mb-1 text-xs font-semibold">
                      <MapPin className="h-3 w-3 text-primary shrink-0" />{" "}
                      {trx.masjid?.name}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {trx.description || "Tanpa deskripsi."}
                    </p>
                    {trx.transaction_type === "income" && trx.donor && (
                      <p className="text-[10px] uppercase tracking-wider font-bold mt-2 pt-2 border-t border-border/50 text-foreground">
                        Oleh:{" "}
                        <span className="text-primary">
                          {trx.donor.is_anonymous
                            ? "Hamba Allah"
                            : trx.donor.name}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-16 text-center">
                <Search className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground font-medium">
                  Tidak ada data transaksi.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
