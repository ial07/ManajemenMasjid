"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { userService } from "@/services/user.service";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Plus, Trash2, Edit } from "lucide-react";

export default function PenggunaAdminPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "admin_masjid",
    masjid_id: "",
  });

  const { data: users, isLoading: isLoadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: userService.getAll,
    enabled: user?.role === "admin_desa",
  });

  const { data: masjids, isLoading: isLoadingMasjids } = useQuery({
    queryKey: ["masjids"],
    queryFn: masjidService.getAll,
    enabled: user?.role === "admin_desa" && formData.role === "admin_masjid",
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => userService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      userService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => userService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "admin_masjid",
      masjid_id: "",
    });
    setEditingId(null);
  };

  const openEdit = (userData: any) => {
    setFormData({
      name: userData.name,
      email: userData.email,
      password: "", // User will leave blank if they don't want to change it
      role: userData.role,
      masjid_id: userData.masjid_id ? String(userData.masjid_id) : "",
    });
    setEditingId(userData.id);
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submitData: any = {
      name: formData.name,
      email: formData.email,
      role: formData.role,
      masjid_id:
        formData.role === "admin_masjid" ? Number(formData.masjid_id) : null,
    };

    if (formData.password) {
      submitData.password = formData.password;
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (user?.role !== "admin_desa") {
    return (
      <Card className="border-destructive bg-destructive/5 max-w-lg mx-auto mt-12">
        <CardContent className="pt-6 text-center text-destructive flex flex-col items-center">
          <AlertCircle className="h-12 w-12 mb-4 opacity-50" />
          <h2 className="text-xl font-bold mb-2">Akses Ditolak</h2>
          <p>Hanya Admin Desa yang dapat mengakses manajemen pengguna.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            User Management
          </h1>
          <p className="text-muted-foreground">
            Manage mosque administrators and assign them to mosques.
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
              <Plus className="h-4 w-4 mr-2" /> Add User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-2xl glass-card border-border/40">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-foreground">
                {editingId ? "Edit User" : "Add New User"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  className="bg-background/50"
                  placeholder="e.g. Ahmad Desa"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                  className="bg-background/50"
                  placeholder="admin@desa.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">
                  Password{" "}
                  {editingId && (
                    <span className="text-xs text-muted-foreground font-normal">
                      (Leave blank to keep unchanged)
                    </span>
                  )}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  required={!editingId}
                  className="bg-background/50"
                  placeholder="••••••••"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <select
                  id="role"
                  className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  required
                >
                  <option value="admin_masjid">Admin Masjid</option>
                  <option value="admin_desa">Admin Desa</option>
                </select>
              </div>

              {formData.role === "admin_masjid" && (
                <div className="space-y-2">
                  <Label htmlFor="masjid">Assign Mosque</Label>
                  <select
                    id="masjid"
                    className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                    value={formData.masjid_id}
                    onChange={(e) =>
                      setFormData({ ...formData, masjid_id: e.target.value })
                    }
                    required={formData.role === "admin_masjid"}
                  >
                    <option value="" disabled>
                      Select Mosque
                    </option>
                    {masjids?.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Button
                type="submit"
                className="w-full rounded-xl mt-6"
                disabled={isSaving}
              >
                {isSaving
                  ? "Saving..."
                  : editingId
                    ? "Update User"
                    : "Add User"}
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
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Assigned Mosque</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingUsers ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-5 w-32" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-48" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-40" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-8 w-16 ml-auto rounded-lg" />
                    </TableCell>
                  </TableRow>
                ))
              ) : users?.length ? (
                users.map((u) => (
                  <TableRow key={u.id} className="group hover:bg-muted/20">
                    <TableCell className="font-semibold text-foreground">
                      {u.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {u.email}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          u.role === "admin_desa"
                            ? "bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                            : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        }
                      >
                        {u.role.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {u.role === "admin_desa"
                        ? "All Mosques"
                        : u.masjid?.name || "Pending Assignment"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-primary hover:bg-primary/10 hover:text-primary rounded-xl"
                          onClick={() => openEdit(u)}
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
                                "Are you sure you want to delete this user?",
                              )
                            ) {
                              deleteMutation.mutate(u.id);
                            }
                          }}
                          disabled={
                            deleteMutation.isPending || u.id === user?.id
                          } // Prevent self deletion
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
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No users found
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
