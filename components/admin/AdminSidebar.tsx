"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout, type AdminUser } from "@/lib/adminAuth";
import { Globe, LayoutDashboard, Settings, LogOut, ExternalLink, Plus, SlidersHorizontal, Film, Camera, Images, Briefcase, Tag, LayoutGrid, MessageSquare, ShoppingCart, Map } from "lucide-react";

const NAV = [
  { section: "Principal" },
  { label: "Dashboard",        href: "/admin",                   icon: LayoutDashboard },
  { section: "Contenu" },
  { label: "Photos 360°",      href: "/admin/pages/photos",      icon: Camera },
  { label: "Vidéos 4K/360°",   href: "/admin/pages/videos",      icon: Film },
  { label: "Photogallery",     href: "/admin/pages/galerie",     icon: Images },
  { label: "Hero Carousel",    href: "/admin/hero",              icon: SlidersHorizontal },
  { section: "Pages" },
  { label: "Toutes les pages", href: "/admin/pages",             icon: LayoutGrid },
  { label: "Services",         href: "/admin/pages/services",    icon: Briefcase },
  { label: "Tarifs",           href: "/admin/pages/tarifs",      icon: Tag },
  { section: "Interactions" },
  { label: "Commentaires",     href: "/admin/commentaires",      icon: MessageSquare },
  { label: "Commandes",        href: "/admin/commandes",         icon: ShoppingCart },
  { section: "Système" },
  { label: "Paramètres",       href: "/admin/parametres",        icon: Settings },
];

interface Props { user?: AdminUser | null }

export default function AdminSidebar({ user }: Props) {
  const path   = usePathname();
  const router = useRouter();

  const handleLogout = () => { logout(); router.replace("/admin/login"); };

  return (
    <aside className="w-56 flex-shrink-0 h-full flex flex-col"
      style={{ background: "#0d0d0d", borderRight: "1px solid rgba(255,255,255,0.06)" }}>

      {/* Logo */}
      <Link href="/admin" className="flex items-center gap-2.5 px-4 py-4 border-b border-white/6 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
          <Globe size={15} className="text-black" />
        </div>
        <div>
          <div className="text-white text-sm font-bold" style={{ fontFamily: "var(--font-outfit)" }}>LineUp_VR</div>
          <div className="text-white/25 text-[9px] uppercase tracking-widest">Admin</div>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map((item, i) => {
          if ("section" in item) {
            return (
              <p key={i} className="px-2 pt-4 pb-1.5 text-[9px] font-bold uppercase tracking-widest text-white/20">
                {item.section}
              </p>
            );
          }
          const active = item.href === "/admin"
            ? path === "/admin"
            : path.startsWith(item.href);

          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                item.accent
                  ? "text-black bg-white hover:bg-white/90"
                  : active
                    ? "text-white bg-white/10"
                    : "text-white/40 hover:text-white hover:bg-white/6"
              }`}>
              <item.icon size={14} className={item.accent ? "text-black" : active ? "text-white" : "text-white/35 group-hover:text-white/70"} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 pb-4 space-y-1 flex-shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/5 mt-3">
          <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-black text-[11px] font-bold flex-shrink-0">
            {user?.avatar ?? "?"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-xs font-semibold truncate">{user?.name ?? "—"}</div>
            <div className="text-white/25 text-[10px]">Administrateur</div>
          </div>
        </div>
        <a href="/" target="_blank" className="flex items-center gap-2 px-3 py-2 rounded-xl text-white/30 hover:text-white/60 text-xs transition-colors">
          <ExternalLink size={12} /> Voir le site
        </a>
        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-white/30 hover:text-red-400 text-xs transition-colors">
          <LogOut size={12} /> Déconnexion
        </button>
      </div>
    </aside>
  );
}
