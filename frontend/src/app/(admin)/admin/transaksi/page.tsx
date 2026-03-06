"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { transactionService } from "@/services/transaction.service";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Trash2,
  Search,
  FileText,
  CalendarDays,
  TrendingUp,
  TrendingDown,
  Filter,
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
    month: "long",
    year: "numeric",
  });
}

export default function TransaksiAdminPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Filters
  const [transactionType, setTransactionType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Form State
  const [formData, setFormData] = useState({
    transaction_type: "income",
    category_id: "",
    amount: "",
    description: "",
    transaction_date: new Date().toISOString().split("T")[0],
  });

  const masjidId = user?.role === "admin_desa" ? undefined : user?.masjid_id;

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["admin-transactions", masjidId, transactionType],
    queryFn: () =>
      transactionService.getAll({
        masjid_id: masjidId || undefined,
        transaction_type:
          transactionType !== "all" ? transactionType : undefined,
      }),
  });

  const categories = [
    { id: 1, name: "Infaq Jumat", type: "income" },
    { id: 2, name: "Sedekah Umum", type: "income" },
    { id: 3, name: "Operasional", type: "expense" },
    { id: 4, name: "Pembangunan", type: "expense" },
    { id: 5, name: "Bantuan Sosial", type: "expense" },
  ];

  const createMutation = useMutation({
    mutationFn: (data: FormData) => transactionService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["admin-global-summary"] });
      queryClient.invalidateQueries({
        queryKey: ["admin-latest-transactions"],
      });
      setIsDialogOpen(false);
      setFormData({
        transaction_type: "income",
        category_id: "",
        amount: "",
        description: "",
        transaction_date: new Date().toISOString().split("T")[0],
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => transactionService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["admin-global-summary"] });
      queryClient.invalidateQueries({
        queryKey: ["admin-latest-transactions"],
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append("transaction_type", formData.transaction_type);
    data.append("category_id", formData.category_id);
    data.append("amount", formData.amount);
    data.append("description", formData.description);
    data.append("transaction_date", formData.transaction_date);
    if (user?.masjid_id) {
      data.append("masjid_id", user.masjid_id.toString());
    }
    if (user?.role === "admin_desa" && !user.masjid_id) {
      data.append("masjid_id", "1"); // Fallback for dev purposes
    }
    createMutation.mutate(data);
  };

  // Client-side filtering logic
  const filteredData = transactions?.data?.filter((t) => {
    // Text search
    const matchesSearch =
      t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.masjid?.name?.toLowerCase().includes(searchQuery.toLowerCase());

    // Date range
    let matchesDate = true;
    const trxDataDate = new Date(t.transaction_date).getTime();
    if (startDate) {
      matchesDate = matchesDate && trxDataDate >= new Date(startDate).getTime();
    }
    if (endDate) {
      // Allow end of day inclusion
      const endD = new Date(endDate);
      endD.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && trxDataDate <= endD.getTime();
    }

    return matchesSearch && matchesDate;
  });

  return (
    <div className="space-y-8 animate-fade-in-up pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
            Buku Besar Transaksi
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Kelola arsip mutasi kas, pengeluaran operasional, dan infaq umat.
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="h-11 px-6 rounded-xl bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:scale-105 transition-transform group">
              <Plus className="mr-2 h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />{" "}
              Catat Mutasi Baru
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-3xl p-0 overflow-hidden border-border/40 max-h-[90vh] overflow-y-auto">
            <div className="bg-muted/30 p-6 border-b border-border/20">
              <DialogTitle className="text-xl font-bold">
                Catat Transaksi Finansial
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Pastikan data yang dimasukkan valid dan akurat.
              </p>
            </div>
            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-5 bg-background"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Arus Kas
                  </Label>
                  <Select
                    value={formData.transaction_type}
                    onValueChange={(val) =>
                      setFormData({
                        ...formData,
                        transaction_type: val,
                        category_id: "",
                      })
                    }
                  >
                    <SelectTrigger className="h-12 rounded-xl border-border/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem
                        value="income"
                        className="font-semibold text-green-600 focus:bg-green-50 focus:text-green-700"
                      >
                        Pemasukan (+)
                      </SelectItem>
                      <SelectItem
                        value="expense"
                        className="font-semibold text-red-500 focus:bg-red-50 focus:text-red-700"
                      >
                        Pengeluaran (-)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Kategori
                  </Label>
                  <Select
                    value={formData.category_id}
                    onValueChange={(val) =>
                      setFormData({ ...formData, category_id: val })
                    }
                    required
                  >
                    <SelectTrigger className="h-12 rounded-xl border-border/50">
                      <SelectValue placeholder="Pilih Kategori" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {categories
                        .filter((c) => c.type === formData.transaction_type)
                        .map((c) => (
                          <SelectItem key={c.id} value={c.id.toString()}>
                            {c.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Nominal (Rp)
                </Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">
                    Rp
                  </span>
                  <Input
                    type="number"
                    className="h-12 pl-12 rounded-xl border-border/50 font-mono text-lg font-bold"
                    placeholder="0"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Tanggal
                </Label>
                <Input
                  type="date"
                  className="h-12 rounded-xl border-border/50"
                  value={formData.transaction_date}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      transaction_date: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Keterangan Opsional
                </Label>
                <Input
                  className="h-12 rounded-xl border-border/50"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Catatan tujuan atau asal dana..."
                />
              </div>
              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl text-base font-bold shadow-sm"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending
                    ? "Menyimpan ke Sistem..."
                    : "Verifikasi & Simpan Transaksi"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-card rounded-3xl border-border/40 shadow-soft overflow-hidden">
        {/* Filters Bar */}
        <div className="p-6 border-b border-border/20 bg-muted/10">
          <div className="flex flex-col xl:flex-row gap-4 items-center justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 w-full gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari transaksi..."
                  className="pl-9 h-11 rounded-xl border-border/50 bg-background"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select
                value={transactionType}
                onValueChange={setTransactionType}
              >
                <SelectTrigger className="h-11 rounded-xl border-border/50 bg-background">
                  <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Semua Mutasi" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all">Semua Tipe</SelectItem>
                  <SelectItem value="income">Hanya Pemasukan</SelectItem>
                  <SelectItem value="expense">Hanya Pengeluaran</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative">
                <Label className="absolute -top-2.5 left-3 bg-muted/10 px-1 text-[10px] uppercase font-bold text-muted-foreground">
                  Tanggal Mulai
                </Label>
                <Input
                  type="date"
                  className="h-11 rounded-xl border-border/50 bg-background"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="relative">
                <Label className="absolute -top-2.5 left-3 bg-muted/10 px-1 text-[10px] uppercase font-bold text-muted-foreground">
                  Tanggal Akhir
                </Label>
                <Input
                  type="date"
                  className="h-11 rounded-xl border-border/50 bg-background"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Transactions List */}
        <div className="p-0">
          {/* Desktop Table View */}
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/20 bg-muted/5">
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Date
                  </th>
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Description
                  </th>
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Type
                  </th>
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Created By
                  </th>
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider text-right">
                    Actions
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
                        <Skeleton className="h-4 w-48" />
                      </td>
                      <td className="py-4 px-6">
                        <Skeleton className="h-6 w-24 rounded-full" />
                      </td>
                      <td className="py-4 px-6">
                        <Skeleton className="h-4 w-24" />
                      </td>
                      <td className="py-4 px-6">
                        <Skeleton className="h-4 w-32" />
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Skeleton className="h-8 w-8 rounded-lg ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : filteredData?.length ? (
                  filteredData.map((trx) => (
                    <tr
                      key={trx.id}
                      className="hover:bg-muted/10 transition-colors group"
                    >
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <CalendarDays className="h-4 w-4 text-muted-foreground" />
                          {formatDate(trx.transaction_date)}
                        </div>
                      </td>
                      <td className="py-4 px-6 max-w-sm">
                        <p className="text-sm font-semibold">
                          {trx.category?.name}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {trx.description || "N/A"}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <Badge
                          variant="outline"
                          className={`font-bold ${trx.transaction_type === "income" ? "bg-green-500/10 text-green-600 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"}`}
                        >
                          {trx.transaction_type === "income"
                            ? "Income"
                            : "Expense"}
                        </Badge>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span
                          className={`text-base font-black font-mono tracking-tight ${trx.transaction_type === "income" ? "text-green-600" : "text-red-500"}`}
                        >
                          {trx.transaction_type === "income" ? "+" : "-"}
                          {formatRupiah(Number(trx.amount))}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-sm font-medium">
                          {user?.role === "admin_desa"
                            ? trx.masjid?.name || "Global"
                            : "Admin Masjid"}
                        </p>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => {
                            if (confirm("Delete this transaction?")) {
                              deleteMutation.mutate(trx.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-16 text-center">
                      <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground font-medium">
                        No transactions match your criteria.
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
                <div key={i} className="p-5 space-y-3">
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-1/4" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                </div>
              ))
            ) : filteredData?.length ? (
              filteredData.map((trx) => (
                <div
                  key={trx.id}
                  className="p-5 hover:bg-muted/10 transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1.5 leading-none">
                      <CalendarDays className="h-3 w-3" /> Tanggal
                    </p>
                    <p className="text-xs font-semibold">
                      {formatDate(trx.transaction_date)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-3 mt-4">
                    <div className="bg-background/50 border border-border/30 rounded-xl p-3">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase leading-none mb-1.5">
                        Keterangan
                      </p>
                      <p className="text-xs font-bold leading-tight">
                        {trx.category?.name || "Umum"}
                      </p>
                      <p className="text-[10px] text-muted-foreground line-clamp-2 mt-1">
                        {trx.description || "N/A"}
                      </p>
                    </div>
                    <div className="bg-background/50 border border-border/30 rounded-xl p-3 flex flex-col justify-between">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase leading-none mb-1.5">
                        Jenis
                      </p>
                      <div className="flex items-center gap-1.5">
                        <div
                          className={`h-6 w-6 rounded-lg flex items-center justify-center shrink-0 ${trx.transaction_type === "income" ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-500"}`}
                        >
                          {trx.transaction_type === "income" ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                        </div>
                        <span
                          className={`text-xs font-bold ${trx.transaction_type === "income" ? "text-green-600" : "text-red-500"}`}
                        >
                          {trx.transaction_type === "income"
                            ? "Income"
                            : "Expense"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/40 pt-3">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">
                      Nominal
                    </p>
                    <span
                      className={`text-lg font-black font-mono tracking-tight ${trx.transaction_type === "income" ? "text-green-600" : "text-red-500"}`}
                    >
                      {trx.transaction_type === "income" ? "+" : "-"}
                      {formatRupiah(Number(trx.amount))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/10">
                    <p className="text-[10px] text-muted-foreground">
                      {user?.role === "admin_desa"
                        ? trx.masjid?.name || "Global"
                        : "Admin Masjid"}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[10px] text-destructive hover:bg-destructive/10 rounded-lg px-2"
                      onClick={() => {
                        if (confirm("Hapus data mutasi ini?")) {
                          deleteMutation.mutate(trx.id);
                        }
                      }}
                    >
                      <Trash2 className="h-3 w-3 mr-1" /> Hapus
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-16 text-center">
                <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground font-medium">
                  Buku besar bersih.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
