import { Images, MapPin, Heart, Share2, Search } from "lucide-react";

const ALBUMS = [
  { id: "1", name: "Maroc Sauvage", count: 48, cover: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80", tag: "Nouveau" },
  { id: "2", name: "Asie du Sud-Est", count: 124, cover: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80", tag: "" },
  { id: "3", name: "Islande — Feu & Glace", count: 67, cover: "https://images.unsplash.com/photo-1520769945061-0a448c463865?w=800&q=80", tag: "" },
  { id: "4", name: "Patagonie", count: 89, cover: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80", tag: "Populaire" },
  { id: "5", name: "Cités Médiévales Europe", count: 203, cover: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=800&q=80", tag: "" },
  { id: "6", name: "Océan Indien", count: 55, cover: "https://images.unsplash.com/photo-1499363536502-87642509e31b?w=800&q=80", tag: "" },
  { id: "7", name: "Japon — Quatre saisons", count: 176, cover: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80", tag: "" },
  { id: "8", name: "Afrique — Grands espaces", count: 91, cover: "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=800&q=80", tag: "Nouveau" },
];

export default function GaleriePage() {
  return (
    <main style={{ background: "#fdf6f0", minHeight: "100vh", paddingTop: "88px" }}>

      {/* Hero orange */}
      <section className="py-16 px-5 text-center"
        style={{ background: "linear-gradient(135deg, #c45c10 0%, #7a3008 100%)" }}>
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-5"
          style={{ background: "rgba(255,160,60,0.2)", color: "#ffa03c", border: "1px solid rgba(255,160,60,0.3)" }}>
          <Images size={12} /> Collection complète
        </span>
        <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4" style={{ fontFamily: "var(--font-outfit)" }}>
          Photogallery
        </h1>
        <p className="text-lg max-w-xl mx-auto mb-8" style={{ color: "rgba(255,255,255,0.65)" }}>
          Parcourez notre bibliothèque de +1 200 photos et panoramas classés par destination.
        </p>
        <div className="max-w-md mx-auto relative">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.5)" }} />
          <input
            type="text"
            placeholder="Rechercher une destination..."
            className="w-full pl-10 pr-4 py-3 rounded-full text-sm outline-none"
            style={{ background: "rgba(255,255,255,0.12)", color: "white", border: "1px solid rgba(255,255,255,0.2)" }}
          />
        </div>
      </section>

      {/* Stats */}
      <div className="max-w-4xl mx-auto px-5 py-8">
        <div className="grid grid-cols-3 gap-4 text-center">
          {[["1 200+", "Photos"], ["48", "Albums"], ["32", "Pays"]].map(([n, l]) => (
            <div key={l} className="rounded-2xl py-5"
              style={{ background: "#ffffff", border: "1px solid #f0d8c0" }}>
              <p className="text-2xl font-bold" style={{ color: "#c45c10", fontFamily: "var(--font-outfit)" }}>{n}</p>
              <p className="text-xs mt-0.5" style={{ color: "#8a6a50" }}>{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Albums */}
      <section className="max-w-7xl mx-auto px-5 pb-16">
        <h2 className="text-xl font-bold mb-6" style={{ color: "#2a1a0a", fontFamily: "var(--font-outfit)" }}>Albums</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ALBUMS.map(a => (
            <div key={a.id} className="group rounded-2xl overflow-hidden cursor-pointer"
              style={{ background: "#ffffff", border: "1px solid #f0d8c0", boxShadow: "0 2px 12px rgba(100,40,0,0.07)" }}>
              <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
                <img src={a.cover} alt={a.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                {a.tag && (
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white"
                    style={{ background: "#c45c10" }}>{a.tag}</span>
                )}
                <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)" }}>
                    <Heart size={13} className="text-white" />
                  </button>
                  <button className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)" }}>
                    <Share2 size={13} className="text-white" />
                  </button>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm" style={{ color: "#2a1a0a" }}>{a.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: "#8a6a50" }}>{a.count} photos</p>
                </div>
                <Images size={15} style={{ color: "#c0a080" }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
