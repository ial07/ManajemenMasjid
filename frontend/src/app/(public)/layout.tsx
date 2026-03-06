"use client";

import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col relative bg-background overflow-x-hidden selection:bg-primary/20 selection:text-foreground">
      {/* Ambient glowing background effect */}
      <div className="fixed inset-0 ambient-gradient pointer-events-none z-0" />

      {/* Main Content Area */}
      <div className="relative z-10 flex flex-col min-h-screen pb-24 md:pb-0">
        <Navbar />
        <main className="flex-1 w-full">{children}</main>

        <footer className="border-t border-border/10 bg-background/30 backdrop-blur-md mt-auto">
          <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-center md:text-left">
                <p className="text-sm font-bold text-gradient">
                  Transparansi Keuangan Masjid Desa
                </p>
                <p className="text-xs text-muted-foreground mt-2 max-w-sm">
                  Menghadirkan keterbukaan dan akuntabilitas untuk setiap
                  pengelolaan dana ummat.
                </p>
              </div>
              <div className="text-center md:text-right">
                <p className="text-xs text-muted-foreground font-serif tracking-widest opacity-80 mb-2">
                  بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </p>
                <p className="text-[10px] text-muted-foreground/50">
                  Hak Cipta © {new Date().getFullYear()} Sistem Transparansi
                  Masjid
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>

      <BottomNav />
    </div>
  );
}
