"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import {
  LayoutDashboard,
  Wallet,
  Megaphone,
  Users,
  LogOut,
  Menu,
  ChevronUp,
  Settings,
  Landmark,
  Search,
  Bell,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const menuItems = [
    {
      title: "Dashboard",
      url: "/admin",
      icon: LayoutDashboard,
      roles: ["admin_desa", "admin_masjid"],
    },
    {
      title: "Financial Transactions",
      url: "/admin/transaksi",
      icon: Wallet,
      roles: ["admin_masjid"],
    },
    {
      title: "Announcements",
      url: "/admin/pengumuman",
      icon: Megaphone,
      roles: ["admin_desa", "admin_masjid"],
    },
    ...(user?.role === "admin_desa"
      ? [
          {
            title: "Masjid Management",
            url: "/admin/masjid",
            icon: Landmark,
            roles: ["admin_desa"],
          },
          {
            title: "User Management",
            url: "/admin/pengguna",
            icon: Users,
            roles: ["admin_desa"],
          },
          {
            title: "System Settings",
            url: "/admin/settings",
            icon: Settings,
            roles: ["admin_desa"],
          },
        ]
      : []),
  ];

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-background overflow-hidden relative selection:bg-primary/20 selection:text-foreground">
        {/* Glow effect for background */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

        <Sidebar
          variant="sidebar"
          collapsible="icon"
          className="border-r border-border/40 bg-background/50 backdrop-blur-xl z-40"
        >
          <SidebarHeader className="border-b border-border/20 py-4 px-3">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  asChild
                  className="hover:bg-transparent"
                >
                  <Link href="/" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-sm transition-transform hover:scale-105">
                      <Landmark className="h-5 w-5" />
                    </div>
                    <div className="grid flex-1 text-left leading-tight">
                      <span className="truncate font-bold text-gradient text-sm">
                        Transparansi
                      </span>
                      <span className="truncate text-[10px] tracking-widest uppercase font-semibold text-muted-foreground">
                        Masjid Desa
                      </span>
                    </div>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent className="px-3 py-6">
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 mb-4">
                Aktivitas Utama
              </p>
              <SidebarMenu>
                {menuItems.map((item) => {
                  const isActive =
                    pathname === item.url ||
                    (item.url !== "/admin" && pathname.startsWith(item.url));
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.title}
                        className={`h-11 rounded-xl transition-all duration-300 font-medium ${
                          isActive
                            ? "bg-primary/10 text-primary shadow-sm hover:bg-primary/15"
                            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                        }`}
                      >
                        <Link
                          href={item.url}
                          className="flex items-center gap-3"
                        >
                          <item.icon
                            className={`h-4 w-4 ${isActive ? "text-primary scale-110" : ""}`}
                          />
                          <span className="text-sm">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </div>
          </SidebarContent>

          <SidebarFooter className="border-t border-border/20 p-4">
            <div className="bg-muted/30 rounded-2xl p-3 border border-border/40">
              <div className="flex items-center gap-3 mb-3">
                <Avatar className="h-9 w-9 border border-primary/20 bg-primary/10">
                  <AvatarFallback className="bg-transparent text-primary font-bold">
                    {user?.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="text-sm font-bold truncate text-foreground">
                    {user?.name}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground truncate">
                    {user?.role.replace("_", " ")}
                  </span>
                </div>
              </div>
              <Button
                onClick={logout}
                variant="ghost"
                className="w-full justify-start h-9 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl"
              >
                <LogOut className="mr-2 h-3.5 w-3.5" />
                Akhiri Sesi
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10 w-full">
          {/* Futuristic Floating Header */}
          <header className="h-20 flex items-center justify-between px-6 lg:px-10 shrink-0 sticky top-0 z-30">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="h-9 w-9 rounded-xl border border-border/50 bg-background/50 backdrop-blur-md shadow-sm" />
              <div className="hidden md:flex flex-col">
                <h2 className="text-sm font-bold text-foreground capitalize">
                  {pathname.split("/").pop() || "Dashboard"}
                </h2>
                <p className="text-xs text-muted-foreground font-medium">
                  Panel Manajemen Masjid Desa
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Pencarian Cepat..."
                  className="h-9 pl-9 rounded-xl bg-background/50 backdrop-blur-sm border-border/50 shadow-sm focus-visible:ring-primary/30"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl border-border/50 bg-background/50 backdrop-blur-sm shadow-sm"
              >
                <Bell className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 pb-24 pt-2">
            <div className="max-w-7xl mx-auto w-full">{children}</div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
