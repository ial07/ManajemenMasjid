"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { masjidService } from "@/services/masjid.service";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Plus, Trash2, Edit } from "lucide-react";

export default function MasjidAdminPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "masjid",
    address: "",
    description: "",
  });

  const { data: masjids, isLoading } = useQuery({
    queryKey: ["admin-masjids"],
    queryFn: masjidService.getAll,
    enabled: user?.role === "admin_desa",
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => masjidService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-masjids"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) =>
      masjidService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-masjids"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => masjidService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-masjids"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      type: "masjid",
      address: "",
      description: "",
    });
    setEditingId(null);
  };

  const openEdit = (masjid: any) => {
    setFormData({
      name: masjid.name,
      type: masjid.type,
      address: masjid.address || "",
      description: masjid.description || "",
    });
    setEditingId(masjid.id);
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", formData.name);
    data.append("type", formData.type);
    data.append("address", formData.address);
    data.append("description", formData.description);

    if (editingId) {
      updateMutation.mutate({ id: editingId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (user?.role !== "admin_desa") {
    return (
      <Card className="border-destructive bg-destructive/5 max-w-lg mx-auto mt-12">
        <CardContent className="pt-6 text-center text-destructive flex flex-col items-center">
          <AlertCircle className="h-12 w-12 mb-4 opacity-50" />
          <h2 className="text-xl font-bold mb-2">Akses Ditolak</h2>
          <p>Hanya Admin Desa yang dapat mengakses manajemen masjid.</p>
        </CardContent>
      </Card>
    );
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Mosque Management
          </h1>
          <p className="text-muted-foreground">
            Create, edit, and deactivate administrative zones for mosques.
          </p>
        </div>

        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            if (!open) resetForm();
            setIsDialogOpen(open);
          }}
        >
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-md">
              <Plus className="h-4 w-4 mr-2" /> Add Mosque
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-2xl glass-card border-border/40 max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-foreground">
                {editingId ? "Edit Mosque" : "Add New Mosque"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Mosque Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  className="bg-background/50"
                  placeholder="e.g. Masjid Al Ikhlas"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <select
                  id="type"
                  className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  required
                >
                  <option value="masjid">Masjid Utama</option>
                  <option value="mushola">Mushola</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className="bg-background/50 resize-none"
                  placeholder="Mosque address location"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="bg-background/50 resize-none"
                  placeholder="Short description or history"
                  rows={3}
                />
              </div>

              <Button
                type="submit"
                className="w-full rounded-xl mt-6"
                disabled={isSaving}
              >
                {isSaving
                  ? "Saving..."
                  : editingId
                    ? "Update Mosque"
                    : "Add Mosque"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="glass-card border-border/40 overflow-hidden shadow-soft rounded-2xl">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Mosque Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Address</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-5 w-40" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-48" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-8 w-16 ml-auto rounded-lg" />
                    </TableCell>
                  </TableRow>
                ))
              ) : masjids?.length ? (
                masjids.map((m) => (
                  <TableRow key={m.id} className="group hover:bg-muted/20">
                    <TableCell className="font-semibold text-foreground">
                      {m.name}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          m.type === "masjid"
                            ? "bg-primary/10 text-primary border-primary/20"
                            : "bg-muted text-muted-foreground"
                        }
                      >
                        {m.type === "masjid" ? "Masjid Utama" : "Mushola"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-pre-wrap max-w-[200px] truncate">
                      {m.address || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-primary hover:bg-primary/10 hover:text-primary rounded-xl"
                          onClick={() => openEdit(m)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive rounded-xl"
                          onClick={() => {
                            if (
                              confirm(
                                "Are you sure you want to deactivate/delete this mosque?",
                              )
                            ) {
                              deleteMutation.mutate(m.id);
                            }
                          }}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No mosques found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
