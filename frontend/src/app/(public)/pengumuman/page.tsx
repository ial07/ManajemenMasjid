"use client";

import { useQuery } from "@tanstack/react-query";
import { announcementService } from "@/services/announcement.service";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Megaphone, MapPin, Search } from "lucide-react";

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function PengumumanPage() {
  const { data: announcements, isLoading } = useQuery({
    queryKey: ["announcements"],
    queryFn: () => announcementService.getAll(undefined, 1),
  });

  return (
    <div className="container mx-auto px-4 pt-32 pb-24 md:pt-40">
      <div className="max-w-3xl mx-auto text-center mb-16 animate-fade-in-up">
        <Badge
          variant="outline"
          className="mb-6 py-1.5 px-4 bg-primary/5 border-primary/20 text-primary uppercase tracking-widest text-[10px] sm:text-xs"
        >
          Pusat Informasi
        </Badge>
        <h1 className="text-3xl md:text-5xl font-extrabold mb-6 tracking-tight text-foreground">
          Pengumuman & Kegiatan
        </h1>
        <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
          Arsip informasi kegiatan, jadwal kajian, dan agenda penting seluruh
          masjid di lingkungan terdaftar.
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
                <Skeleton className="h-6 w-3/4 rounded-lg" />
                <Skeleton className="h-10 w-10 rounded-2xl" />
              </div>
              <Skeleton className="h-4 w-1/3 mb-6 rounded-md" />
              <Skeleton className="h-24 w-full mb-6 rounded-xl" />
              <Skeleton className="h-6 w-1/3 rounded-md" />
            </div>
          ))
        ) : announcements?.data?.length ? (
          announcements.data.map((ann, index) => (
            <div
              key={ann.id}
              className={`glass-card rounded-3xl p-6 md:p-8 group hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 relative overflow-hidden flex flex-col`}
              style={{ animationDelay: `${(index % 4) * 100}ms` }}
            >
              <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-5 transition-opacity duration-500 pointer-events-none">
                <Megaphone className="h-32 w-32 text-primary" />
              </div>

              <div className="flex items-start justify-between gap-4 mb-4 relative z-10">
                <h3 className="text-lg font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2">
                  {ann.title}
                </h3>
                <div className="h-10 w-10 rounded-2xl bg-accent/10 text-accent flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-500">
                  <Megaphone className="h-5 w-5" />
                </div>
              </div>

              <div className="flex items-center gap-2 mb-6 relative z-10">
                <Badge
                  variant="secondary"
                  className="px-2 py-0.5 rounded-lg text-[10px] uppercase tracking-widest font-bold bg-primary/10 text-primary"
                >
                  AGENDA
                </Badge>
                <span className="text-xs font-semibold text-muted-foreground flex items-center">
                  <CalendarDays className="h-3.5 w-3.5 mr-1" />
                  {formatDate(ann.publish_date)}
                </span>
              </div>

              <div className="relative z-10 flex-grow mb-6">
                <p className="text-sm text-foreground/80 leading-relaxed line-clamp-4">
                  {ann.content}
                </p>
              </div>

              {ann.masjid && (
                <div className="flex items-center gap-2 pt-5 border-t border-border/40 relative z-10 mt-auto">
                  <div className="h-8 w-8 rounded-xl bg-muted flex items-center justify-center shrink-0">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <span className="text-xs font-semibold text-muted-foreground">
                    Diumumkan oleh {ann.creator?.name || "Admin"} di{" "}
                    {ann.masjid.name}
                  </span>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center text-muted-foreground glass-card rounded-3xl border-dashed">
            <div className="h-20 w-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-6">
              <Megaphone className="h-10 w-10 opacity-40 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">
              Belum ada pengumuman
            </h3>
            <p className="text-sm">
              Informasi dan agenda kegiatan masjid akan tampil di sini
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
