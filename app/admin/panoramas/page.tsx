"use client";

import { useEffect, useState } from "react";
import { getAllPanoramas, deletePanorama } from "@/lib/store";
import type { Panorama } from "@/lib/data";
import Link from "next/link";
import { Plus, Search, Edit2, Trash2, Eye, MapPin, Star } from "lucide-react";

export default function AdminPanoramasPage() {
  const [panoramas, setPanoramas] = useState<Panorama[]>([]);
  const [query, setQuery]         = useState("");
  const [toDelete, setToDelete]   = useState<string | null>(null);

  useEffect(() => { setPanoramas(getAllPanoramas()); }, []);

  const filtered = panoramas.filter(p =>
    p.title.toLowerCase().includes(query.toLowerCase()) ||
    p.location.toLowerCase().includes(query.toLowerCase())
  );

  const handleDelete = (id: string) => {
    deletePanorama(id);
    setPanoramas(getAllPanoramas());
    setToDelete(null);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>Panoramas</h1>
          <p className="text-white/30 text-sm mt-0.5">{panoramas.length} panoramas au total</p>
        </div>
        <Link href="/admin/panoramas/ajouter"
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors">
          <Plus size={14} /> Ajouter
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" />
        <input type="search" value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Rechercher un panorama…"
          className="w-full max-w-sm pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-white/20 outline-none"
          style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.08)" }} />
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
        {/* Head */}
        <div className="grid grid-cols-[2fr_1fr_1fr_80px_120px] gap-4 px-5 py-3 text-white/30 text-xs uppercase tracking-wide border-b border-white/6"
          style={{ background: "#161616" }}>
          <span>Panorama</span>
          <span>Localisation</span>
          <span>Catégorie</span>
          <span>Vues</span>
          <span className="text-right">Actions</span>
        </div>

        <div className="divide-y divide-white/5" style={{ background: "#141414" }}>
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-white/25 text-sm">Aucun résultat</div>
          ) : (
            filtered.map(p => (
              <div key={p.id} className="grid grid-cols-[2fr_1fr_1fr_80px_120px] gap-4 items-center px-5 py-3.5 hover:bg-white/3 transition-colors group">
                {/* Thumb + title */}
                <div className="flex items-center gap-3 min-w-0">
                  <img src={p.thumbnail} alt={p.title}
                    className="w-14 h-10 rounded-lg object-cover flex-shrink-0" />
                  <div className="min-w-0">
                    <div className="text-white text-sm font-medium truncate flex items-center gap-1.5">
                      {p.title}
                      {p.featured && <Star size={10} className="text-yellow-400 flex-shrink-0" fill="currentColor" />}
                      {p.new && <span className="px-1.5 py-0.5 rounded text-[9px] font-bold text-black bg-white flex-shrink-0">NEW</span>}
                    </div>
                    <div className="text-white/30 text-xs truncate">{p.subtitle}</div>
                  </div>
                </div>
                {/* Location */}
                <div className="flex items-center gap-1 text-white/40 text-xs min-w-0">
                  <MapPin size={10} className="flex-shrink-0" />
                  <span className="truncate">{p.location}, {p.country}</span>
                </div>
                {/* Category */}
                <span className="px-2.5 py-1 rounded-full text-xs text-white/50 w-fit capitalize"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  {p.category}
                </span>
                {/* Views */}
                <div className="flex items-center gap-1 text-white/35 text-xs">
                  <Eye size={10} /> {(p.views / 1000).toFixed(0)}k
                </div>
                {/* Actions */}
                <div className="flex items-center justify-end gap-1.5">
                  <Link href={`/panorama/${p.id}`} target="_blank"
                    className="p-1.5 rounded-lg text-white/25 hover:text-white hover:bg-white/8 transition-all">
                    <Eye size={13} />
                  </Link>
                  <Link href={`/admin/panoramas/${p.id}/modifier`}
                    className="p-1.5 rounded-lg text-white/25 hover:text-white hover:bg-white/8 transition-all">
                    <Edit2 size={13} />
                  </Link>
                  <button onClick={() => setToDelete(p.id)}
                    className="p-1.5 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-400/10 transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Delete modal */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm mx-4 p-6 rounded-2xl"
            style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.1)" }}>
            <h3 className="text-white font-bold text-lg mb-2">Supprimer le panorama ?</h3>
            <p className="text-white/45 text-sm mb-6">
              « {panoramas.find(p => p.id === toDelete)?.title} » sera supprimé définitivement.
            </p>
            <div className="flex items-center gap-3">
              <button onClick={() => handleDelete(toDelete)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-500 hover:bg-red-600 transition-colors">
                Supprimer
              </button>
              <button onClick={() => setToDelete(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white/60 border border-white/15 hover:bg-white/8 transition-colors">
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
