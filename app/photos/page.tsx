"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Camera, MapPin, Globe2, Eye, ChevronDown, X, SlidersHorizontal } from "lucide-react";
import { getPhotos, type PhotoEntry } from "@/lib/photosData";

/* Extrait ville et pays depuis "Ville, Pays" */
function parsePlacePhoto(place: string) {
  const parts = place.split(",").map(s => s.trim());
  return {
    ville: parts.length > 1 ? parts.slice(0, -1).join(", ") : parts[0],
    pays:  parts.length > 1 ? parts[parts.length - 1] : "",
  };
}

type Filters = { pays: string; ville: string; year: string };
const EMPTY_FILTERS: Filters = { pays: "", ville: "", year: "" };

export default function PhotosPage() {
  const [photos, setPhotos]   = useState<PhotoEntry[]>([]);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  useEffect(() => { getPhotos().then(setPhotos); }, []);

  /* Options dynamiques */
  const options = useMemo(() => {
    const pays   = [...new Set(photos.map(p => parsePlacePhoto(p.place).pays).filter(Boolean))].sort();
    const villes = [...new Set(
      photos
        .filter(p => !filters.pays || parsePlacePhoto(p.place).pays === filters.pays)
        .map(p => parsePlacePhoto(p.place).ville)
        .filter(Boolean)
    )].sort();
    const years  = [...new Set(photos.map(p => p.year).filter(Boolean) as number[])].sort((a, b) => b - a);
    return { pays, villes, years };
  }, [photos, filters.pays]);

  /* Filtrage */
  const filtered = useMemo(() => {
    return photos.filter(p => {
      const { ville, pays } = parsePlacePhoto(p.place);
      if (filters.pays && pays !== filters.pays) return false;
      if (filters.ville && ville !== filters.ville) return false;
      if (filters.year && String(p.year) !== filters.year) return false;
      return true;
    });
  }, [photos, filters]);

  const set = (k: keyof Filters, val: string) => {
    setFilters(prev => {
      const next = { ...prev, [k]: val };
      if (k === "pays") next.ville = "";
      return next;
    });
  };
  const reset = () => setFilters(EMPTY_FILTERS);
  const activeCount = Object.values(filters).filter(Boolean).length;

  const SelectEl = ({ label, value, opts, onChange }: {
    label: string; value: string; opts: (string | number)[];
    onChange: (v: string) => void;
  }) => (
    <div className="relative flex-shrink-0">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="appearance-none pl-3 pr-8 py-2 rounded-xl text-xs font-medium outline-none cursor-pointer transition-all"
        style={{
          background: value ? "#1a6b3a" : "#ffffff",
          color:      value ? "white" : "#4a6e52",
          border:     `1px solid ${value ? "#1a6b3a" : "#c0dfc8"}`,
          minWidth: "120px",
        }}>
        <option value="">{label}</option>
        {opts.map(o => <option key={o} value={String(o)}>{o}</option>)}
      </select>
      <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ color: value ? "rgba(255,255,255,0.7)" : "#4a6e52" }} />
    </div>
  );

  return (
    <main style={{ background: "#f2fbf5", minHeight: "100vh", paddingTop: "88px" }}>

      {/* Hero vert */}
      <section className="py-16 px-5 text-center"
        style={{ background: "linear-gradient(135deg, #1a6b3a 0%, #0d3d20 100%)" }}>
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-5"
          style={{ background: "rgba(72,210,120,0.15)", color: "#48d278", border: "1px solid rgba(72,210,120,0.25)" }}>
          <Camera size={12} /> Photographie immersive
        </span>
        <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4" style={{ fontFamily: "var(--font-outfit)" }}>
          Photos 360°
        </h1>
        <p className="text-lg max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.65)" }}>
          Des panoramas équirectangulaires ultra haute résolution capturés aux quatre coins du globe.
        </p>
        <div className="flex items-center justify-center gap-6 mt-6 text-white/40 text-sm">
          <span><span className="text-white/70 font-semibold">{photos.length}</span> panoramas</span>
          <span>·</span>
          <span><span className="text-white/70 font-semibold">{photos.filter(p => p.panoramaUrl).length}</span> vue 360° active</span>
        </div>
      </section>

      {/* Barre de filtres */}
      <section className="sticky top-[72px] z-20"
        style={{ background: "rgba(242,251,245,0.97)", backdropFilter: "blur(14px)", borderBottom: "1px solid #c0dfc8" }}>
        <div className="max-w-7xl mx-auto px-5">

          <div className="flex items-center gap-2 py-3 overflow-x-auto scrollbar-none">

            <button
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
              style={{
                background: activeCount ? "#1a6b3a" : "#ffffff",
                color:      activeCount ? "white" : "#4a6e52",
                border:     `1px solid ${activeCount ? "#1a6b3a" : "#c0dfc8"}`,
                cursor: "default",
              }}>
              <SlidersHorizontal size={13} />
              Filtres
              {activeCount > 0 && (
                <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
                  style={{ background: "rgba(255,255,255,0.3)" }}>{activeCount}</span>
              )}
            </button>

            <div className="w-px h-5 flex-shrink-0" style={{ background: "#c0dfc8" }} />

            <SelectEl label="Tous les pays"     value={filters.pays}  opts={options.pays}   onChange={v => set("pays", v)} />
            <SelectEl label="Toutes les villes" value={filters.ville} opts={options.villes} onChange={v => set("ville", v)} />
            {options.years.length > 0 && (
              <SelectEl label="Toutes années"   value={filters.year}  opts={options.years}  onChange={v => set("year", v)} />
            )}

            {activeCount > 0 && (
              <button onClick={reset}
                className="flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium transition-all hover:opacity-80"
                style={{ background: "rgba(220,38,38,0.07)", color: "#dc2626", border: "1px solid rgba(220,38,38,0.18)" }}>
                <X size={11} /> Réinitialiser
              </button>
            )}

            <span className="flex-shrink-0 ml-auto text-xs font-medium" style={{ color: "#4a6e52" }}>
              {filtered.length} photo{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Tags actifs */}
          {activeCount > 0 && (
            <div className="flex items-center gap-2 pb-3 flex-wrap">
              {Object.entries(filters).filter(([, v]) => v).map(([k, v]) => {
                const labels: Record<string, string> = { pays: "Pays", ville: "Ville", year: "Année" };
                return (
                  <span key={k} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
                    style={{ background: "rgba(26,107,58,0.08)", color: "#1a6b3a", border: "1px solid rgba(26,107,58,0.18)" }}>
                    <span style={{ color: "#4a6e52" }}>{labels[k]} :</span> {v}
                    <button onClick={() => set(k as keyof Filters, "")} className="hover:text-red-500 transition-colors">
                      <X size={10} />
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Grille photos */}
      <section className="max-w-7xl mx-auto px-5 py-10">
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <Camera size={40} className="mx-auto mb-3 opacity-20" style={{ color: "#1a6b3a" }} />
            <p className="text-base font-medium mb-1" style={{ color: "#2d5a3d" }}>Aucun résultat</p>
            <p className="text-sm" style={{ color: "#4a6e52" }}>Essayez de modifier vos filtres</p>
            <button onClick={reset}
              className="mt-4 px-5 py-2 rounded-full text-sm font-semibold text-white transition-all hover:opacity-85"
              style={{ background: "#1a6b3a" }}>Réinitialiser les filtres</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map(p => (
              <Link key={p.id} href={`/photos/${p.id}`}
                className="group relative rounded-xl overflow-hidden block"
                style={{ aspectRatio: "1/1", boxShadow: "0 2px 16px rgba(10,50,20,0.08)" }}>
                <img src={p.thumbnail} alt={p.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                {/* Badges */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold text-white"
                    style={{ background: "#1a6b3a" }}>{p.resolution}</span>
                  {p.year && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold text-white/80"
                      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}>{p.year}</span>
                  )}
                </div>
                {p.panoramaUrl && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white"
                    style={{ background: "rgba(56,184,232,0.25)", border: "1px solid rgba(56,184,232,0.4)" }}>
                    <Globe2 size={9} /> 360°
                  </div>
                )}

                {/* Hover */}
                <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(255,255,255,0.18)", backdropFilter: "blur(8px)", border: "1.5px solid rgba(255,255,255,0.35)" }}>
                    <Eye size={18} className="text-white" />
                  </div>
                </div>

                {/* Info bas */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-white font-semibold text-sm line-clamp-1">{p.title}</p>
                  <p className="flex items-center gap-1 text-white/60 text-xs mt-0.5">
                    <MapPin size={9} /> {p.place}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
