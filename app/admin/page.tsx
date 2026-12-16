"use client";

import { useEffect, useState } from "react";
import { getAllPanoramas } from "@/lib/store";
import { categories } from "@/lib/data";
import Link from "next/link";
import { Image, Eye, Plus, ArrowRight, TrendingUp, MessageSquare, ShoppingCart } from "lucide-react";
import { getComments, getOrders } from "@/lib/commentsStore";

export default function AdminDashboard() {
  const [panoramas, setPanoramas]             = useState<any[]>([]);
  const [pendingComments, setPendingComments] = useState(0);
  const [newOrders, setNewOrders]             = useState(0);

  useEffect(() => {
    setPanoramas(getAllPanoramas());
    getComments().then(cs => setPendingComments(cs.filter(c => c.status === "pending").length));
    getOrders().then(os => setNewOrders(os.filter(o => o.status === "new").length));
  }, []);

  const totalViews = panoramas.reduce((s, p) => s + p.views, 0);
  const newCount   = panoramas.filter(p => p.new).length;
  const recent     = [...panoramas].sort((a, b) => b.year - a.year).slice(0, 5);

  const KPI = [
    { label: "Total panoramas",  value: panoramas.length,                    icon: Image,         color: "#fff"     },
    { label: "Vues totales",     value: `${(totalViews/1000).toFixed(0)}k`,  icon: Eye,           color: "#fff"     },
    { label: "Commentaires",     value: pendingComments,                     icon: MessageSquare, color: pendingComments > 0 ? "#d4a017" : "#fff", href: "/admin/commentaires" },
    { label: "Nouvelles commandes", value: newOrders,                        icon: ShoppingCart,  color: newOrders > 0 ? "#38b8e8" : "#fff",       href: "/admin/commandes"    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>Tableau de bord</h1>
          <p className="text-white/30 text-sm mt-0.5">Bienvenue dans l'espace d'administration LineUp_VR</p>
        </div>
        <Link href="/admin/panoramas/ajouter"
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors">
          <Plus size={14} /> Ajouter
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {KPI.map(({ label, value, icon: Icon, color, href }: any) => {
          const content = (
            <div className="p-5 rounded-2xl transition-all"
              style={{ background: "#161616", border: `1px solid ${color !== "#fff" ? color + "40" : "rgba(255,255,255,0.07)"}` }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/30 text-xs uppercase tracking-wide">{label}</span>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: color !== "#fff" ? color + "20" : "rgba(255,255,255,0.08)" }}>
                  <Icon size={13} style={{ color: color !== "#fff" ? color : "rgba(255,255,255,0.5)" }} />
                </div>
              </div>
              <div className="text-3xl font-bold" style={{ color: color !== "#fff" ? color : "white", fontFamily: "var(--font-outfit)" }}>{value}</div>
            </div>
          );
          return href
            ? <Link key={label} href={href} className="hover:opacity-85 transition-opacity">{content}</Link>
            : <div key={label}>{content}</div>;
        })}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/admin/panoramas/ajouter"
          className="flex items-center gap-4 p-5 rounded-2xl group transition-all hover:bg-white/5"
          style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
            <Plus size={18} className="text-black" />
          </div>
          <div>
            <div className="text-white font-semibold text-sm">Ajouter un panorama</div>
            <div className="text-white/35 text-xs mt-0.5">Importer une nouvelle vue 360°</div>
          </div>
          <ArrowRight size={16} className="text-white/20 ml-auto group-hover:text-white/50 transition-colors" />
        </Link>

        <Link href="/admin/panoramas"
          className="flex items-center gap-4 p-5 rounded-2xl group transition-all hover:bg-white/5"
          style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
            <Image size={18} className="text-white/60" />
          </div>
          <div>
            <div className="text-white font-semibold text-sm">Gérer les panoramas</div>
            <div className="text-white/35 text-xs mt-0.5">{panoramas.length} panoramas disponibles</div>
          </div>
          <ArrowRight size={16} className="text-white/20 ml-auto group-hover:text-white/50 transition-colors" />
        </Link>

        <Link href="/admin/commentaires"
          className="flex items-center gap-4 p-5 rounded-2xl group transition-all hover:bg-white/5"
          style={{ background: "#161616", border: `1px solid ${pendingComments > 0 ? "rgba(212,160,23,0.3)" : "rgba(255,255,255,0.07)"}` }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: pendingComments > 0 ? "rgba(212,160,23,0.15)" : "rgba(255,255,255,0.08)" }}>
            <MessageSquare size={18} style={{ color: pendingComments > 0 ? "#d4a017" : "rgba(255,255,255,0.5)" }} />
          </div>
          <div>
            <div className="text-white font-semibold text-sm">Commentaires</div>
            <div className="text-white/35 text-xs mt-0.5">{pendingComments} en attente de modération</div>
          </div>
          <ArrowRight size={16} className="text-white/20 ml-auto group-hover:text-white/50 transition-colors" />
        </Link>

        <Link href="/admin/commandes"
          className="flex items-center gap-4 p-5 rounded-2xl group transition-all hover:bg-white/5"
          style={{ background: "#161616", border: `1px solid ${newOrders > 0 ? "rgba(56,184,232,0.3)" : "rgba(255,255,255,0.07)"}` }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: newOrders > 0 ? "rgba(56,184,232,0.15)" : "rgba(255,255,255,0.08)" }}>
            <ShoppingCart size={18} style={{ color: newOrders > 0 ? "#38b8e8" : "rgba(255,255,255,0.5)" }} />
          </div>
          <div>
            <div className="text-white font-semibold text-sm">Commandes</div>
            <div className="text-white/35 text-xs mt-0.5">{newOrders} nouvelle{newOrders > 1 ? "s" : ""} demande{newOrders > 1 ? "s" : ""}</div>
          </div>
          <ArrowRight size={16} className="text-white/20 ml-auto group-hover:text-white/50 transition-colors" />
        </Link>
      </div>

      {/* Recent panoramas */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/6">
          <h2 className="text-white font-semibold text-sm">Panoramas récents</h2>
          <Link href="/admin/panoramas" className="text-white/35 text-xs hover:text-white transition-colors flex items-center gap-1">
            Voir tout <ArrowRight size={11} />
          </Link>
        </div>
        <div className="divide-y divide-white/5">
          {recent.map(p => (
            <div key={p.id} className="flex items-center gap-4 px-5 py-3 hover:bg-white/3 transition-colors">
              <img src={p.thumbnail} alt={p.title}
                className="w-12 h-9 rounded-lg object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium truncate">{p.title}</div>
                <div className="text-white/30 text-xs mt-0.5">{p.location}, {p.country}</div>
              </div>
              <div className="text-white/30 text-xs flex items-center gap-1 hidden sm:flex">
                <Eye size={10} /> {(p.views/1000).toFixed(0)}k
              </div>
              {p.new && <span className="px-2 py-0.5 rounded text-[10px] font-bold text-black bg-white flex-shrink-0">NEW</span>}
              <Link href={`/admin/panoramas/${p.id}/modifier`}
                className="text-white/25 hover:text-white text-xs transition-colors flex-shrink-0">
                Modifier
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
