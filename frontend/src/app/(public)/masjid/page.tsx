"use client";

import { useQuery } from "@tanstack/react-query";
import { masjidService } from "@/services/masjid.service";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Landmark,
  MapPin,
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function MasjidPage() {
  const { data: masjids, isLoading } = useQuery({
    queryKey: ["masjids"],
    queryFn: () => masjidService.getAll(),
  });

  return (
    <div className="container mx-auto px-4 pt-32 pb-24 md:pt-40">
      <div className="max-w-3xl mx-auto text-center mb-16 animate-fade-in-up">
        <Badge
          variant="outline"
          className="mb-6 py-1.5 px-4 bg-primary/5 border-primary/20 text-primary uppercase tracking-widest text-[10px] sm:text-xs"
        >
          Jaringan Masjid
        </Badge>
        <h1 className="text-3xl md:text-5xl font-extrabold mb-6 tracking-tight text-foreground">
          Daftar Masjid & Mushola
        </h1>
        <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
          Telusuri dan pantau secara transparan keuangan seluruh masjid dan
          mushola di lingkungan Anda secara real-time.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-7xl mx-auto">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="glass-card rounded-3xl p-6 md:p-8 animate-pulse-bg"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-2xl" />
                  <div>
                    <Skeleton className="h-5 w-32 mb-2" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                </div>
              </div>
              <Skeleton className="h-20 w-full rounded-2xl mb-4" />
              <Skeleton className="h-10 w-full rounded-full" />
            </div>
          ))
        ) : masjids?.length ? (
          masjids.map((masjid, index) => (
            <div
              key={masjid.id}
              className={`glass-card rounded-3xl p-6 md:p-8 group hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 relative overflow-hidden flex flex-col`}
              style={{ animationDelay: `${(index % 4) * 100}ms` }}
            >
              <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-5 transition-opacity duration-500 pointer-events-none">
                <Landmark className="h-32 w-32" />
              </div>

              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-gradient-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                    <Landmark className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold leading-tight line-clamp-2 mb-1.5 group-hover:text-primary transition-colors">
                      {masjid.name}
                    </h3>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 mr-1 text-primary/70 shrink-0" />
                      <span className="line-clamp-1">
                        {masjid.address || "Alamat tidak tersedia"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-4 flex gap-2 relative z-10">
                <Badge
                  variant={masjid.type === "masjid" ? "default" : "secondary"}
                  className={`capitalize px-3 py-1 text-[10px] font-bold tracking-wider rounded-lg ${
                    masjid.type === "masjid"
                      ? "bg-primary/10 text-primary border-transparent"
                      : "bg-muted text-muted-foreground border-transparent"
                  }`}
                >
                  {masjid.type}
                </Badge>
              </div>

              <div className="bg-background/50 backdrop-blur-sm rounded-2xl p-5 mb-6 border border-border/40 relative z-10 mt-auto">
                <div className="flex items-center gap-2 mb-1.5">
                  <Wallet className="h-4 w-4 text-primary" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                    Total Dana Umat
                  </span>
                </div>
                <p className="text-2xl font-black text-foreground mb-4 font-mono tracking-tight">
                  {formatRupiah(masjid.balance || 0)}
                </p>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-muted-foreground mb-1">
                      <TrendingUp className="h-3 w-3 text-green-500" />
                      Pemasukan
                    </div>
                    <p className="text-sm font-bold text-green-600">
                      {formatRupiah(masjid.total_income || 0)}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-muted-foreground mb-1">
                      <TrendingDown className="h-3 w-3 text-red-500" />
                      Pengeluaran
                    </div>
                    <p className="text-sm font-bold text-red-500">
                      {formatRupiah(masjid.total_expense || 0)}
                    </p>
                  </div>
                </div>
              </div>

              <Link
                href={`/masjid/${masjid.id}`}
                className="block relative z-10 mt-auto"
              >
                <Button className="w-full justify-between rounded-xl h-12 bg-white/50 hover:bg-primary text-foreground hover:text-primary-foreground border border-border/50 shadow-sm transition-all duration-300 group/btn">
                  <span className="font-semibold text-sm">
                    Lihat Detail Transparansi
                  </span>
                  <div className="h-6 w-6 rounded-full bg-background flex items-center justify-center group-hover/btn:bg-primary-foreground/20 transition-colors">
                    <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                  </div>
                </Button>
              </Link>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center text-muted-foreground glass-card rounded-3xl border-dashed">
            <Landmark className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <h3 className="text-xl font-bold text-foreground mb-2">
              Belum ada data masjid
            </h3>
            <p className="text-sm">
              Data jaringan masjid dan mushola akan muncul di sini
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
