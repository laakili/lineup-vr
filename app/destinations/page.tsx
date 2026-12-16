"use client";

import { useState, useMemo } from "react";
import { panoramas, categories } from "@/lib/data";
import PanoramaCard from "@/components/ui/PanoramaCard";
import { Search, SlidersHorizontal, Globe } from "lucide-react";

const CONTINENTS = ["Tous", "Afrique", "Europe", "Asie", "Amériques", "Océanie"];
const SORT = ["Popularité", "Récent", "Nom A–Z"];

export default function DestinationsPage() {
  const [query, setQuery]       = useState("");
  const [cat, setCat]           = useState("all");
  const [continent, setContinent] = useState("Tous");
  const [sort, setSort]         = useState("Popularité");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = [...panoramas];
    if (cat !== "all") list = list.filter(p => p.category === cat);
    if (continent !== "Tous") list = list.filter(p => p.continent === continent);
    if (query) list = list.filter(p =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.location.toLowerCase().includes(query.toLowerCase()) ||
      p.country.toLowerCase().includes(query.toLowerCase())
    );
    if (sort === "Popularité") list.sort((a, b) => b.views - a.views);
    if (sort === "Récent")     list.sort((a, b) => b.year - a.year);
    if (sort === "Nom A–Z")    list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [query, cat, continent, sort]);

  return (
    <div className="min-h-screen bg-ink pt-16">
      {/* Header */}
      <div className="py-14 border-b border-white/5" style={{ background: "linear-gradient(180deg,#111 0%,#0a0a0a 100%)" }}>
        <div className="max-w-7xl mx-auto px-5 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Globe size={15} className="text-white/40" />
            <span className="text-white/40 text-xs uppercase tracking-widest">Bibliothèque 360°</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-3" style={{ fontFamily: "var(--font-outfit)" }}>
            Tous les Panoramas
          </h1>
          <p className="text-white/40 text-lg">{panoramas.length} destinations · {filtered.length} résultats</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 py-8">
        {/* Search + filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1 relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Rechercher un lieu, un pays…"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none"
              style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.08)" }}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-white/60 hover:text-white transition-colors"
            style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <SlidersHorizontal size={14} /> Filtres
          </button>
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="px-4 py-2.5 rounded-xl text-sm text-white/70 outline-none"
            style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            {SORT.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Category pills */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                cat === c.id
                  ? "text-black bg-white"
                  : "text-white/50 border border-white/10 hover:text-white hover:border-white/25"
              }`}
            >
              <span>{c.icon}</span> {c.label}
            </button>
          ))}
        </div>

        {/* Continent filter */}
        {showFilters && (
          <div className="flex items-center gap-2 flex-wrap mb-6 p-4 rounded-xl" style={{ background: "#111", border: "1px solid rgba(255,255,255,0.06)" }}>
            <span className="text-white/30 text-xs uppercase tracking-wide mr-2">Continent :</span>
            {CONTINENTS.map(c => (
              <button
                key={c}
                onClick={() => setContinent(c)}
                className={`px-3 py-1.5 rounded-full text-xs transition-all ${
                  continent === c ? "text-black bg-white" : "text-white/50 border border-white/10 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="py-24 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-white/40 text-lg">Aucun panorama trouvé</p>
            <button onClick={() => { setQuery(""); setCat("all"); setContinent("Tous"); }}
              className="mt-4 text-white/50 text-sm underline hover:text-white">
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map(p => <PanoramaCard key={p.id} {...p} size="md" />)}
          </div>
        )}
      </div>
    </div>
  );
}
