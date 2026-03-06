"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Landmark,
  FileText,
  Bell,
  Users,
  Settings,
  Wallet,
  Megaphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

import { useAuth } from "@/contexts/AuthContext";

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const navItems =
    user?.role === "admin_desa"
      ? [
          { name: "Dashboard", href: "/admin", icon: Home },
          { name: "Mosques", href: "/admin/masjid", icon: Landmark },
          { name: "Users", href: "/admin/pengguna", icon: Users },
          { name: "Settings", href: "/admin/settings", icon: Settings },
        ]
      : [
          { name: "Dashboard", href: "/admin", icon: Home },
          { name: "Transactions", href: "/admin/transaksi", icon: Wallet },
          { name: "Announcements", href: "/admin/pengumuman", icon: Megaphone },
        ];

  return (
    <div className="md:hidden fixed bottom-4 left-4 right-4 z-50 animate-fade-in-up">
      <div className="glass-card rounded-2xl p-2 flex justify-around items-center">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-16 h-14 rounded-xl transition-all duration-300 relative overflow-hidden group",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {isActive && (
                <div className="absolute inset-0 bg-primary/10 transition-transform duration-300 rounded-xl" />
              )}
              <item.icon
                className={cn(
                  "h-5 w-5 mb-1 transition-all duration-300",
                  isActive
                    ? "scale-110 drop-shadow-md"
                    : "group-hover:scale-110",
                )}
              />
              <span
                className={cn(
                  "text-[10px] font-medium transition-all duration-300",
                  isActive ? "font-bold" : "",
                )}
              >
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
