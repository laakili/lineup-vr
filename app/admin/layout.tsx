"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getSession, type AdminUser } from "@/lib/adminAuth";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Menu, X, Bell } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [user, setUser]         = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (!session && pathname !== "/admin/login") {
      router.replace("/admin/login");
    } else {
      setUser(session);
      setChecking(false);
    }
  }, [pathname, router]);

  if (pathname === "/admin/login") return <>{children}</>;

  if (checking) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-ink">
        <div className="w-6 h-6 border-2 border-white/10 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex overflow-hidden bg-ink">
      {/* Sidebar desktop */}
      <div className="hidden lg:block h-full">
        <AdminSidebar user={user} />
      </div>

      {/* Sidebar mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="relative h-full">
            <AdminSidebar user={user} />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="flex-shrink-0 flex items-center justify-between px-5 h-14 border-b border-white/6"
          style={{ background: "rgba(13,13,13,0.97)", backdropFilter: "blur(12px)" }}>
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-1.5 text-white/50 hover:text-white transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <span className="text-white/30 text-sm hidden sm:block">
              {pathname === "/admin" ? "Tableau de bord" :
               pathname.startsWith("/admin/panoramas/ajouter") ? "Ajouter un panorama" :
               pathname.startsWith("/admin/panoramas") ? "Gestion panoramas" :
               pathname.startsWith("/admin/parametres") ? "Paramètres" : "Admin"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 text-white/30 hover:text-white transition-colors rounded-lg hover:bg-white/6">
              <Bell size={16} />
            </button>
            <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-black text-[11px] font-bold">
              {user?.avatar ?? "?"}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto" style={{ background: "#0f0f0f" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
