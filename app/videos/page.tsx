"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Play, Clock, MapPin, ChevronDown, X, SlidersHorizontal } from "lucide-react";
import { getVideos, type VideoEntry } from "@/lib/videoData";

/* Extrait ville et pays depuis "Ville, Pays" */
function parsePlaceVideo(place: string) {
  const parts = place.split(",").map(s => s.trim());
  return {
    ville: parts.length > 1 ? parts.slice(0, -1).join(", ") : parts[0],
    pays:  parts.length > 1 ? parts[parts.length - 1] : "",
  };
}

type Filters = { pays: string; ville: string; year: string; type: string };
const EMPTY_FILTERS: Filters = { pays: "", ville: "", year: "", type: "" };

export default function VideosPage() {
  const [videos, setVideos]   = useState<VideoEntry[]>([]);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [open, setOpen]       = useState(false);

  useEffect(() => { getVideos().then(setVideos); }, []);

  /* Options dynamiques depuis les données */
  const options = useMemo(() => {
    const pays  = [...new Set(videos.map(v => parsePlaceVideo(v.place).pays).filter(Boolean))].sort();
    const villes = [...new Set(
      videos
        .filter(v => !filters.pays || parsePlaceVideo(v.place).pays === filters.pays)
        .map(v => parsePlaceVideo(v.place).ville)
        .filter(Boolean)
    )].sort();
    const years = [...new Set(videos.map(v => v.year).filter(Boolean) as number[])].sort((a, b) => b - a);
    return { pays, villes, years };
  }, [videos, filters.pays]);

  /* Filtrage */
  const filtered = useMemo(() => {
    return videos.filter(v => {
      const { ville, pays } = parsePlaceVideo(v.place);
      if (filters.pays && pays !== filters.pays) return false;
      if (filters.ville && ville !== filters.ville) return false;
      if (filters.year && String(v.year) !== filters.year) return false;
      if (filters.type && v.videoType !== filters.type) return false;
      return true;
    });
  }, [videos, filters]);

  const set = (k: keyof Filters, val: string) => {
    setFilters(prev => {
      const next = { ...prev, [k]: val };
      if (k === "pays") next.ville = "";
      return next;
    });
  };
  const reset = () => setFilters(EMPTY_FILTERS);
  const activeCount = Object.values(filters).filter(Boolean).length;

  const SelectEl = ({ label, value, opts, onChange, accent }: {
    label: string; value: string; opts: (string | number)[];
    onChange: (v: string) => void; accent?: string;
  }) => (
    <div className="relative flex-shrink-0">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="appearance-none pl-3 pr-8 py-2 rounded-xl text-xs font-medium outline-none cursor-pointer transition-all"
        style={{
          background: value ? (accent ?? "var(--primary)") : "var(--surface)",
          color:      value ? "white" : "var(--text-2)",
          border:     `1px solid ${value ? (accent ?? "var(--primary)") : "var(--border)"}`,
          minWidth: "110px",
        }}>
        <option value="">{label}</option>
        {opts.map(o => <option key={o} value={String(o)}>{o}</option>)}
      </select>
      <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ color: value ? "rgba(255,255,255,0.7)" : "var(--text-3)" }} />
    </div>
  );

  return (
    <main style={{ background: "var(--bg)", minHeight: "100vh", paddingTop: "88px" }}>

      {/* Hero */}
      <section className="relative overflow-hidden py-16 px-5"
        style={{ background: "linear-gradient(135deg, var(--primary) 0%, #0d2560 100%)" }}>
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-5"
            style={{ background: "rgba(56,184,232,0.15)", color: "var(--alpine)", border: "1px solid rgba(56,184,232,0.25)" }}>
            <Play size={12} /> Vidéothèque immersive
          </span>
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4" style={{ fontFamily: "var(--font-outfit)" }}>
            Vidéos 4K &amp; 360°
          </h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.65)" }}>
            Explorez le monde entier en vidéo immersive haute résolution.
          </p>
        </div>
      </section>

      {/* Barre de filtres */}
      <section className="sticky top-[72px] z-20"
        style={{ background: "rgba(242,245,251,0.97)", backdropFilter: "blur(14px)", borderBottom: "1px solid var(--border)" }}>
        <div className="max-w-7xl mx-auto px-5">

          {/* Ligne principale */}
          <div className="flex items-center gap-2 py-3 overflow-x-auto scrollbar-none">

            {/* Bouton filtres mobile */}
            <button onClick={() => setOpen(o => !o)}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
              style={{
                background: activeCount ? "var(--primary)" : "var(--surface)",
                color:      activeCount ? "white" : "var(--text-2)",
                border:     `1px solid ${activeCount ? "var(--primary)" : "var(--border)"}`,
              }}>
              <SlidersHorizontal size={13} />
              Filtres
              {activeCount > 0 && (
                <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
                  style={{ background: "rgba(255,255,255,0.25)" }}>{activeCount}</span>
              )}
            </button>

            <div className="w-px h-5 flex-shrink-0" style={{ background: "var(--border)" }} />

            {/* Filtres inline */}
            <SelectEl label="Tous les pays"  value={filters.pays}  opts={options.pays}  onChange={v => set("pays", v)} />
            <SelectEl label="Toutes les villes" value={filters.ville} opts={options.villes} onChange={v => set("ville", v)} />
            {options.years.length > 0 && (
              <SelectEl label="Toutes années" value={filters.year} opts={options.years} onChange={v => set("year", v)} />
            )}
            <SelectEl
              label="Tous les types"
              value={filters.type}
              opts={[{ label: "🚁 Drone 4K", value: "drone4k" }, { label: "🌐 360°", value: "360" }].map(o => o.value)}
              onChange={v => set("type", v)}
            />

            {/* Reset */}
            {activeCount > 0 && (
              <button onClick={reset}
                className="flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium transition-all hover:opacity-80"
                style={{ background: "rgba(239,68,68,0.08)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
                <X size={11} /> Réinitialiser
              </button>
            )}

            {/* Compteur résultats */}
            <span className="flex-shrink-0 ml-auto text-xs font-medium" style={{ color: "var(--text-3)" }}>
              {filtered.length} vidéo{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Tags actifs */}
          {activeCount > 0 && (
            <div className="flex items-center gap-2 pb-3 flex-wrap">
              {Object.entries(filters).filter(([, v]) => v).map(([k, v]) => {
                const labels: Record<string, string> = { pays: "Pays", ville: "Ville", year: "Année", type: "Type" };
                const display = k === "type" ? (v === "drone4k" ? "🚁 Drone 4K" : "🌐 360°") : v;
                return (
                  <span key={k} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
                    style={{ background: "rgba(26,58,122,0.08)", color: "var(--primary)", border: "1px solid rgba(26,58,122,0.15)" }}>
                    <span style={{ color: "var(--text-3)" }}>{labels[k]} :</span> {display}
                    <button onClick={() => set(k as keyof Filters, "")} className="hover:text-red-400 transition-colors">
                      <X size={10} />
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Grille vidéos */}
      <section className="max-w-7xl mx-auto px-5 py-10">
        {filtered.length === 0 ? (
          <div className="text-center py-20" style={{ color: "var(--text-3)" }}>
            <Play size={40} className="mx-auto mb-3 opacity-20" />
            <p className="text-base font-medium mb-1" style={{ color: "var(--text-2)" }}>Aucun résultat</p>
            <p className="text-sm">Essayez de modifier vos filtres</p>
            <button onClick={reset} className="mt-4 px-5 py-2 rounded-full text-sm font-semibold text-white transition-all hover:opacity-85"
              style={{ background: "var(--primary)" }}>Réinitialiser les filtres</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(v => (
              <Link key={v.id} href={`/videos/${v.id}`}
                className="group rounded-2xl overflow-hidden block transition-all hover:-translate-y-1"
                style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 2px 12px rgba(17,30,60,0.06)" }}>
                <div className="relative overflow-hidden" style={{ aspectRatio: "16/9" }}>
                  <img src={v.thumbnail} alt={v.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                    {v.videoType && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold"
                        style={v.videoType === "drone4k"
                          ? { background: "rgba(251,146,60,0.85)", color: "white" }
                          : { background: "rgba(56,184,232,0.85)", color: "white" }}>
                        {v.videoType === "drone4k" ? "🚁 Drone 4K" : "🌐 360°"}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold text-white"
                      style={{ background: "var(--primary)" }}>{v.quality}</span>
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    {v.year && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold text-white/80"
                        style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}>{v.year}</span>
                    )}
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] text-white/80"
                      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}>
                      <Clock size={9} /> {v.duration}
                    </span>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-14 h-14 rounded-full flex items-center justify-center"
                      style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", border: "2px solid rgba(255,255,255,0.4)" }}>
                      <Play size={20} className="text-white fill-white ml-1" />
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <p className="font-semibold text-sm mb-1.5 line-clamp-1" style={{ color: "var(--text)" }}>{v.title}</p>
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1 text-xs" style={{ color: "var(--text-3)" }}>
                      <MapPin size={10} /> {v.place}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
