"use client";

import { useState, useEffect } from "react";
import {
  getOrders, updateOrderStatus, deleteOrder,
  getPhotoOrders, updatePhotoOrderStatus, deletePhotoOrder,
  type VideoOrder, type PhotoOrder, type OrderStatus,
} from "@/lib/commentsStore";
import { Trash2, ShoppingCart, Mail, Phone, ChevronDown, ExternalLink, Camera, Play } from "lucide-react";

type UnifiedOrder = (VideoOrder | PhotoOrder) & { contentType: "video" | "photo" };

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string }> = {
  new:         { label: "Nouvelle",  color: "#38b8e8", bg: "rgba(56,184,232,0.12)"  },
  contacted:   { label: "Contacté",  color: "#d4a017", bg: "rgba(212,160,23,0.12)"  },
  in_progress: { label: "En cours",  color: "#8e44ad", bg: "rgba(142,68,173,0.12)"  },
  completed:   { label: "Terminée",  color: "#1a9a50", bg: "rgba(26,154,80,0.12)"   },
  cancelled:   { label: "Annulée",   color: "#c0392b", bg: "rgba(192,57,43,0.12)"   },
};

const ALL_STATUSES: OrderStatus[] = ["new","contacted","in_progress","completed","cancelled"];

export default function AdminCommandes() {
  const [orders, setOrders]       = useState<UnifiedOrder[]>([]);
  const [filter, setFilter]       = useState<OrderStatus | "all">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "video" | "photo">("all");
  const [expanded, setExpanded]   = useState<string | null>(null);

  const reload = async () => {
    const [vos, pos] = await Promise.all([getOrders(), getPhotoOrders()]);
    const unified: UnifiedOrder[] = [
      ...vos.map(o => ({ ...o, contentType: "video" as const })),
      ...pos.map(o => ({ ...o, contentType: "photo" as const })),
    ].sort((a, b) => b.date.localeCompare(a.date));
    setOrders(unified);
  };
  useEffect(() => { reload(); }, []);

  const setStatus = async (o: UnifiedOrder, status: OrderStatus) => {
    if (o.contentType === "video") await updateOrderStatus(o.id, status);
    else await updatePhotoOrderStatus(o.id, status);
    reload();
  };
  const remove = async (o: UnifiedOrder) => {
    if (o.contentType === "video") await deleteOrder(o.id);
    else await deletePhotoOrder(o.id);
    reload();
  };

  const filtered = orders
    .filter(o => filter === "all" || o.status === filter)
    .filter(o => typeFilter === "all" || o.contentType === typeFilter);

  const counts = {
    all:         orders.length,
    new:         orders.filter(o => o.status === "new").length,
    contacted:   orders.filter(o => o.status === "contacted").length,
    in_progress: orders.filter(o => o.status === "in_progress").length,
    completed:   orders.filter(o => o.status === "completed").length,
    cancelled:   orders.filter(o => o.status === "cancelled").length,
  };

  const getTitle = (o: UnifiedOrder) =>
    o.contentType === "video"
      ? (o as VideoOrder).videoTitle
      : (o as PhotoOrder).photoTitle;

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>Commandes</h1>
          <p className="text-white/30 text-sm mt-0.5">Demandes vidéos et photos reçues</p>
        </div>
        {counts.new > 0 && (
          <span className="px-3 py-1.5 rounded-full text-xs font-bold text-white animate-pulse"
            style={{ background: "#38b8e8" }}>
            {counts.new} nouvelle{counts.new > 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 lg:grid-cols-5 gap-3">
        {([
          ["all", "Toutes", "#ffffff"],
          ["new", "Nouvelles", "#38b8e8"],
          ["in_progress", "En cours", "#8e44ad"],
          ["completed", "Terminées", "#1a9a50"],
          ["cancelled", "Annulées", "#c0392b"],
        ] as const).map(([k, l, c]) => (
          <button key={k} onClick={() => setFilter(k)}
            className="p-4 rounded-2xl text-left transition-all"
            style={{
              background: filter === k ? `${c}18` : "#161616",
              border:     `1px solid ${filter === k ? c : "rgba(255,255,255,0.07)"}`,
            }}>
            <p className="text-2xl font-bold" style={{ color: c, fontFamily: "var(--font-outfit)" }}>{counts[k]}</p>
            <p className="text-white/40 text-xs mt-0.5">{l}</p>
          </button>
        ))}
      </div>

      {/* Liste */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/6 flex-wrap gap-3">
          <h2 className="text-white font-semibold text-sm flex items-center gap-2">
            <ShoppingCart size={14} className="text-white/40" />
            {filter === "all" ? "Toutes les commandes" : STATUS_CONFIG[filter as OrderStatus].label}
            <span className="text-white/30">({filtered.length})</span>
          </h2>
          {/* Filtre type */}
          <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
            {([["all","Tous"],["video","Vidéos"],["photo","Photos"]] as const).map(([v, l]) => (
              <button key={v} onClick={() => setTypeFilter(v)}
                className="px-3 py-1.5 text-[11px] transition-colors"
                style={{
                  background: typeFilter === v ? "rgba(255,255,255,0.1)" : "transparent",
                  color: typeFilter === v ? "white" : "rgba(255,255,255,0.35)",
                }}>{l}</button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingCart size={32} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/25 text-sm">Aucune commande</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filtered.map(o => {
              const cfg        = STATUS_CONFIG[o.status];
              const isExpanded = expanded === o.id;
              const title      = getTitle(o);
              return (
                <div key={o.id} className="hover:bg-white/2 transition-colors">
                  <div className="flex items-center gap-4 px-5 py-4 cursor-pointer"
                    onClick={() => setExpanded(isExpanded ? null : o.id)}>

                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cfg.color }} />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <p className="text-white text-sm font-semibold">{o.name}</p>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                          style={{ color: cfg.color, background: cfg.bg }}>{cfg.label}</span>
                        {o.contentType === "video"
                          ? <span className="flex items-center gap-0.5 text-[10px]" style={{ color: "rgba(239,68,68,0.7)" }}><Play size={9} /> Vidéo</span>
                          : <span className="flex items-center gap-0.5 text-[10px]" style={{ color: "rgba(56,184,232,0.7)" }}><Camera size={9} /> Photo</span>
                        }
                      </div>
                      <p className="text-white/30 text-xs truncate">{title} · {o.format} · {o.usage}</p>
                    </div>

                    <p className="text-white/25 text-xs hidden sm:block flex-shrink-0">
                      {new Date(o.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                    </p>

                    <div className="relative flex-shrink-0" onClick={e => e.stopPropagation()}>
                      <select
                        value={o.status}
                        onChange={e => setStatus(o, e.target.value as OrderStatus)}
                        className="appearance-none pl-3 pr-7 py-1.5 rounded-lg text-xs font-medium cursor-pointer outline-none"
                        style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}40` }}>
                        {ALL_STATUSES.map(s => (
                          <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                        ))}
                      </select>
                      <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: cfg.color }} />
                    </div>

                    <ChevronDown size={14} className={`text-white/25 transition-transform flex-shrink-0 ${isExpanded ? "rotate-180" : ""}`} />
                  </div>

                  {isExpanded && (
                    <div className="px-5 pb-5 ml-6">
                      <div className="rounded-xl p-4 space-y-4" style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.06)" }}>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="flex items-center gap-2">
                            <Mail size={13} className="text-white/30 flex-shrink-0" />
                            <div>
                              <p className="text-white/25 text-[10px]">Email</p>
                              <a href={`mailto:${o.email}`} className="text-white/70 text-xs hover:text-white transition-colors">{o.email}</a>
                            </div>
                          </div>
                          {o.phone && (
                            <div className="flex items-center gap-2">
                              <Phone size={13} className="text-white/30 flex-shrink-0" />
                              <div>
                                <p className="text-white/25 text-[10px]">Téléphone</p>
                                <p className="text-white/70 text-xs">{o.phone}</p>
                              </div>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <ExternalLink size={13} className="text-white/30 flex-shrink-0" />
                            <div>
                              <p className="text-white/25 text-[10px]">{o.contentType === "video" ? "Vidéo" : "Photo"} demandée</p>
                              <p className="text-white/70 text-xs">{title}</p>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {[["Format", o.format],["Usage", o.usage],["Date", new Date(o.date).toLocaleDateString("fr-FR")],["Réf.", `#${o.id.toUpperCase()}`]].map(([l,v]) => (
                            <div key={l} className="rounded-lg p-2.5" style={{ background: "rgba(255,255,255,0.04)" }}>
                              <p className="text-white/25 text-[10px] mb-0.5">{l}</p>
                              <p className="text-white/70 text-xs font-medium">{v}</p>
                            </div>
                          ))}
                        </div>

                        {o.message && (
                          <div>
                            <p className="text-white/25 text-[10px] mb-1.5">Message</p>
                            <p className="text-white/60 text-sm leading-relaxed bg-white/4 px-3 py-2.5 rounded-lg">{o.message}</p>
                          </div>
                        )}

                        <div className="flex items-center gap-2 pt-1">
                          <a href={`mailto:${o.email}?subject=Votre demande — ${title}`}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all hover:opacity-85"
                            style={{ background: "#1a3a7a" }}>
                            <Mail size={12} /> Répondre par email
                          </a>
                          <button onClick={() => remove(o)}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs transition-all hover:opacity-80"
                            style={{ background: "rgba(192,57,43,0.12)", color: "#c0392b" }}>
                            <Trash2 size={12} /> Supprimer
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
