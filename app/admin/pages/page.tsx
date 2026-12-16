"use client";

import Link from "next/link";
import { Film, Camera, Images, Briefcase, Tag, ArrowRight, Eye, ExternalLink } from "lucide-react";

const PAGES = [
  { key: "videos",   label: "Vidéo 4K / 360°", icon: Film,     href: "/admin/pages/videos",   preview: "/videos",   color: "#1a3a7a", desc: "Gérer les vidéos et leurs métadonnées" },
  { key: "photos",   label: "Photo 360°",       icon: Camera,   href: "/admin/pages/photos",   preview: "/photos",   color: "#1a6b3a", desc: "Gérer les photos 360° et leur résolution" },
  { key: "galerie",  label: "Photogallery",      icon: Images,   href: "/admin/pages/galerie",  preview: "/galerie",  color: "#c45c10", desc: "Gérer les albums et collections photos" },
  { key: "services", label: "Our Services",      icon: Briefcase,href: "/admin/pages/services", preview: "/services", color: "#6b1a6b", desc: "Gérer les prestations et tarifs affichés" },
  { key: "tarifs",   label: "Tarifs",            icon: Tag,      href: "/admin/pages/tarifs",   preview: "/tarifs",   color: "#1a5a6b", desc: "Gérer les plans tarifaires et la FAQ" },
];

export default function AdminPagesIndex() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>Gestion des pages</h1>
        <p className="text-white/30 text-sm mt-0.5">Modifier le contenu de chaque page du site</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {PAGES.map(({ key, label, icon: Icon, href, preview, color, desc }) => (
          <div key={key} className="rounded-2xl overflow-hidden"
            style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
            {/* Color bar */}
            <div className="h-1.5" style={{ background: color }} />
            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${color}22` }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <div className="flex items-center gap-1.5">
                  <a href={preview} target="_blank" rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-white/25 hover:text-white/60 transition-colors"
                    title="Voir la page">
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>
              <h3 className="text-white font-semibold text-sm mb-1">{label}</h3>
              <p className="text-white/35 text-xs mb-5">{desc}</p>
              <Link href={href}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-85"
                style={{ background: color, color: "white" }}>
                Gérer <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
