"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { Menu, Landmark, LogIn, LogOut, LayoutDashboard } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

const publicLinks = [
  { href: "/", label: "Beranda" },
  { href: "/masjid", label: "Masjid" },
  { href: "/laporan", label: "Laporan" },
  { href: "/pengumuman", label: "Pengumuman" },
];

export function Navbar() {
  const pathname = usePathname();
  const { isAuthenticated, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-0 sm:top-4 left-0 right-0 z-50 flex justify-center w-full px-0 sm:px-4 transition-all duration-300">
      <nav
        className={`w-full max-w-6xl transition-all duration-300 flex items-center justify-between px-4 sm:px-6 h-16 sm:h-14 ${
          scrolled || (typeof window !== "undefined" && window.innerWidth < 640)
            ? "bg-background/80 backdrop-blur-xl border-b sm:border border-border/50 shadow-soft sm:rounded-2xl"
            : "bg-transparent sm:bg-background/40 sm:backdrop-blur-md sm:border sm:border-border/30 sm:rounded-2xl"
        }`}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
            <Landmark className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-[15px] font-bold tracking-tight leading-none text-gradient flex items-center gap-1">
              Transparansi
            </h1>
            <p className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground/80 mt-0.5">
              Masjid Desa Sambirejo
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center justify-center absolute left-1/2 -translate-x-1/2">
          <div className="flex items-center gap-1 p-1 bg-muted/40 backdrop-blur-sm rounded-xl border border-border/40">
            {publicLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-background shadow-sm text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Auth Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link href="/admin">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-2 rounded-xl text-xs font-semibold bg-background/50 backdrop-blur-sm border-border/50"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Dashboard
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="h-8 w-8 p-0 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                title="Keluar"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Link href="/login">
              <Button
                size="sm"
                className="h-8 gap-2 rounded-xl text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition-all hover:scale-105 active:scale-95"
              >
                <LogIn className="h-3.5 w-3.5" />
                Masuk
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Menu Icon */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-[85vw] sm:w-[350px] border-l border-border/20 bg-background/95 backdrop-blur-xl"
          >
            <VisuallyHidden>
              <SheetTitle>Menu Navigasi</SheetTitle>
            </VisuallyHidden>
            <div className="flex flex-col h-full py-6">
              <div className="flex items-center gap-3 mb-8 px-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-sm">
                  <Landmark className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gradient">
                    Transparansi
                  </h2>
                  <p className="text-xs uppercase font-semibold tracking-wider text-muted-foreground">
                    Masjid Desa
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 flex-1">
                {publicLinks.map((link) => {
                  const isActive =
                    pathname === link.href ||
                    (link.href !== "/" && pathname.startsWith(link.href));
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                        isActive
                          ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>

              <div className="border-t border-border/20 pt-6 mt-6">
                {isAuthenticated ? (
                  <div className="space-y-4">
                    <div className="px-2">
                      <p className="text-sm font-semibold text-foreground">
                        {user?.name}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize mt-0.5">
                        {user?.role?.replace("_", " ")}
                      </p>
                    </div>
                    <div className="grid gap-2">
                      <Link href="/admin" onClick={() => setOpen(false)}>
                        <Button
                          variant="outline"
                          className="w-full gap-2 justify-start rounded-xl h-11 border-border/40"
                        >
                          <LayoutDashboard className="h-4 w-4 text-primary" />
                          Masuk Dashboard
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        className="w-full gap-2 justify-start rounded-xl h-11 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => {
                          logout();
                          setOpen(false);
                        }}
                      >
                        <LogOut className="h-4 w-4" />
                        Keluar Akun
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Link href="/login" onClick={() => setOpen(false)}>
                    <Button className="w-full gap-2 h-11 rounded-xl bg-gradient-primary text-primary-foreground shadow-md shadow-primary/20">
                      <LogIn className="h-4 w-4" />
                      Login Administrator
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
