"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { announcementService } from "@/services/announcement.service";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Trash2,
  Megaphone,
  CalendarDays,
  MapPin,
  Search,
} from "lucide-react";

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function PengumumanAdminPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    publish_date: new Date().toISOString().split("T")[0],
  });

  const masjidId = user?.role === "admin_desa" ? undefined : user?.masjid_id;

  const { data: announcements, isLoading } = useQuery({
    queryKey: ["admin-announcements", masjidId],
    queryFn: () => announcementService.getAll(masjidId || undefined),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => announcementService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      setIsDialogOpen(false);
      setFormData({
        title: "",
        content: "",
        publish_date: new Date().toISOString().split("T")[0],
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => announcementService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      masjid_id: user?.masjid_id || 1, // Fallback for admin_desa without specific masjid
    });
  };

  const filteredData = announcements?.data?.filter(
    (a) =>
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.content.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="space-y-8 animate-fade-in-up pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
            Pusat Penyiaran
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Kelola publikasi agenda, kajian, dan informasi kegiatan.
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="h-11 px-6 rounded-xl bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:scale-105 transition-transform">
              <Plus className="mr-2 h-5 w-5" /> Siarkan Pengumuman
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] rounded-3xl p-0 overflow-hidden border-border/40">
            <div className="bg-muted/30 p-6 border-b border-border/20">
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-primary" /> Draf Pengumuman
                Baru
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Informasi ini akan langsung tampil di portal publik.
              </p>
            </div>
            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-5 bg-background"
            >
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Judul Agenda / Berita
                </Label>
                <Input
                  className="h-12 rounded-xl border-border/50 text-base font-medium"
                  placeholder="Contoh: Kajian Rutin Ba'da Maghrib"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Tanggal Pelaksanaan / Rilis
                </Label>
                <Input
                  type="date"
                  className="h-12 rounded-xl border-border/50"
                  value={formData.publish_date}
                  onChange={(e) =>
                    setFormData({ ...formData, publish_date: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Detail Lengkap
                </Label>
                <Textarea
                  className="rounded-xl border-border/50 resize-none leading-relaxed"
                  placeholder="Tuliskan rincian kegiatan, penceramah, lokasi spesifik, atau informasi penting lainnya..."
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  rows={6}
                  required
                />
              </div>
              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl text-base font-bold shadow-sm"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending
                    ? "Sedang Menyiarkan..."
                    : "Terbitkan Sekarang"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-card rounded-3xl border-border/40 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/20 bg-muted/10">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari judul atau isi pengumuman..."
              className="pl-9 h-11 rounded-xl border-border/50 bg-background"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="p-0">
          {/* Desktop View */}
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/20 bg-muted/5">
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Tanggal Tampil
                  </th>
                  {user?.role === "admin_desa" && (
                    <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Lokasi Masjid
                    </th>
                  )}
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Judul & Detail
                  </th>
                  <th className="py-4 px-6 text-xs font-bold text-muted-foreground uppercase tracking-wider text-right">
                    Manajemen
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20">
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      <td className="py-4 px-6">
                        <Skeleton className="h-4 w-32" />
                      </td>
                      {user?.role === "admin_desa" && (
                        <td className="py-4 px-6">
                          <Skeleton className="h-4 w-24" />
                        </td>
                      )}
                      <td className="py-4 px-6">
                        <Skeleton className="h-5 w-1/2 mb-2" />
                        <Skeleton className="h-4 w-3/4" />
                      </td>
                      <td className="py-4 px-6">
                        <Skeleton className="h-8 w-8 rounded-lg ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : filteredData?.length ? (
                  filteredData.map((ann) => (
                    <tr
                      key={ann.id}
                      className="hover:bg-muted/10 transition-colors group"
                    >
                      <td className="py-4 px-6 whitespace-nowrap align-top">
                        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                          <CalendarDays className="h-4 w-4 text-primary" />
                          {formatDate(ann.publish_date)}
                        </div>
                      </td>

                      {user?.role === "admin_desa" && (
                        <td className="py-4 px-6 align-top">
                          <Badge
                            variant="outline"
                            className="bg-muted border-none rounded-md px-2 py-1 text-xs font-semibold"
                          >
                            <MapPin className="h-3 w-3 mr-1 text-muted-foreground" />
                            {ann.masjid?.name || "Global"}
                          </Badge>
                        </td>
                      )}

                      <td className="py-4 px-6">
                        <h4 className="text-base font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                          {ann.title}
                        </h4>
                        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed max-w-2xl">
                          {ann.content}
                        </p>
                      </td>

                      <td className="py-4 px-6 text-right align-top">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => {
                            if (
                              confirm(
                                "Peringatan: Menghapus pengumuman akan menariknya dari portal publik. Lanjutkan?",
                              )
                            ) {
                              deleteMutation.mutate(ann.id);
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
                    <td
                      colSpan={user?.role === "admin_desa" ? 4 : 3}
                      className="py-16 text-center"
                    >
                      <Megaphone className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground font-medium">
                        Belum ada pengumuman disiarkan.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile View */}
          <div className="md:hidden divide-y divide-border/20">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-5 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ))
            ) : filteredData?.length ? (
              filteredData.map((ann) => (
                <div
                  key={ann.id}
                  className="p-5 hover:bg-muted/10 transition-colors"
                >
                  <h4 className="text-base font-bold text-foreground mb-2 leading-tight">
                    {ann.title}
                  </h4>

                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <Badge
                      variant="secondary"
                      className="px-2 py-0.5 rounded-md text-[10px] uppercase font-bold bg-primary/10 text-primary border-none"
                    >
                      <CalendarDays className="h-3 w-3 mr-1" />
                      {new Date(ann.publish_date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </Badge>
                    {user?.role === "admin_desa" && (
                      <span className="text-xs font-semibold text-muted-foreground flex items-center">
                        <MapPin className="h-3 w-3 mr-1" /> {ann.masjid?.name}
                      </span>
                    )}
                  </div>

                  <div className="bg-background/50 rounded-xl p-3 border border-border/30 mb-3">
                    <p className="text-sm text-foreground/80 line-clamp-3">
                      {ann.content}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-xs text-destructive hover:bg-destructive/10 rounded-lg px-3"
                      onClick={() => {
                        if (confirm("Tarik dan hapus pengumuman ini?")) {
                          deleteMutation.mutate(ann.id);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" /> Tarik Siaran
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-16 text-center">
                <Megaphone className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground font-medium">
                  Belum ada pengumuman disiarkan.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
