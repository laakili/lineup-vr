"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Star, ChevronDown } from "lucide-react";
import {
  getServicesCategories,
  ICON_PATHS,
  type CategoryData,
  type IconKey,
} from "@/lib/servicesData";

function SvcIcon({ iconKey, size = 44 }: { iconKey: IconKey; size?: number }) {
  return (
    <svg viewBox="0 0 48 48" fill="white" width={size} height={size}>
      <path d={ICON_PATHS[iconKey]} />
    </svg>
  );
}

const TESTIMONIALS = [
  { name: "Sophie M.", role: "Directrice Hôtel Bellevue", text: "Une expérience de visite virtuelle qui a boosté nos réservations de 40%. Travail exceptionnel.", stars: 5 },
  { name: "Karim B.", role: "Agence Immobilière Atlas", text: "Nos clients adorent visiter les biens en 360° avant de se déplacer. Gain de temps énorme.", stars: 5 },
  { name: "Laura T.", role: "Musée d'Art Moderne", text: "La visite virtuelle de notre exposition a touché des milliers de visiteurs dans le monde entier.", stars: 5 },
];

export default function ServicesPage() {
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [openCat, setOpenCat]       = useState<number | null>(null);
  const [activeItem, setActiveItem] = useState<number>(0);

  useEffect(() => {
    setCategories(getServicesCategories());
  }, []);

  const toggleCat = (idx: number) => {
    if (openCat === idx) { setOpenCat(null); }
    else { setOpenCat(idx); setActiveItem(0); }
  };

  return (
    <main style={{ background: "#e8e8e4", minHeight: "100vh", paddingTop: "88px" }}>

      {/* Header */}
      <section className="max-w-6xl mx-auto px-6 pt-12 pb-8">
        <h1 className="font-bold" style={{ fontSize: "clamp(2rem,4vw,2.75rem)", color: "#111", letterSpacing: "-0.02em" }}>
          Services
        </h1>
      </section>

      {/* Categories */}
      <section className="max-w-6xl mx-auto px-6 pb-16 space-y-10">
        {categories.map((cat, catIdx) => {
          const isOpen = openCat === catIdx;
          const active = cat.items[activeItem] ?? cat.items[0];

          return (
            <div key={cat.id}>
              {/* Category title */}
              <h2 className="text-xl font-semibold mb-5" style={{ color: "#1a6eb5", letterSpacing: "-0.01em" }}>
                {cat.title}
              </h2>

              {/* 4-col card grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {cat.items.map((item, itemIdx) => (
                  <div key={item.id}
                    className="group relative overflow-hidden rounded-xl cursor-pointer"
                    style={{
                      aspectRatio: "4/3",
                      boxShadow: isOpen && activeItem === itemIdx
                        ? "0 0 0 3px #1a6eb5, 0 8px 24px rgba(0,0,0,0.25)"
                        : "0 2px 8px rgba(0,0,0,0.15)",
                      transition: "transform 0.2s, box-shadow 0.2s",
                    }}
                    onClick={() => {
                      if (!isOpen) { setOpenCat(catIdx); setActiveItem(itemIdx); }
                      else { setActiveItem(itemIdx); }
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "none"; }}>
                    <img src={item.image} alt={item.label}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy" />
                    <div className="absolute inset-0"
                      style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.15) 55%, rgba(0,0,0,0.72) 100%)" }} />
                    <div className="absolute inset-0 flex items-center justify-center pb-8"
                      style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.5))" }}>
                      <SvcIcon iconKey={item.iconKey} size={44} />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center py-2.5 px-2"
                      style={{ background: isOpen && activeItem === itemIdx ? "rgba(26,110,181,0.85)" : "rgba(0,0,0,0.68)", backdropFilter: "blur(2px)", transition: "background 0.2s" }}>
                      <span className="text-white font-bold text-center leading-tight"
                        style={{ fontSize: "clamp(8px,1vw,11px)", letterSpacing: "0.04em" }}>
                        {item.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* "Voir les démonstrations" button */}
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => toggleCat(catIdx)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200"
                  style={{
                    background: isOpen ? "#1a6eb5" : "rgba(26,110,181,0.1)",
                    color: isOpen ? "#fff" : "#1a6eb5",
                    border: "1.5px solid #1a6eb5",
                  }}>
                  Voir les démonstrations
                  <ChevronDown size={15} style={{ transition: "transform 0.25s", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }} />
                </button>
              </div>

              {/* ── Expanded demo panel ── */}
              {isOpen && active && (
                <div className="mt-4 rounded-2xl overflow-hidden"
                  style={{ background: "#fff", border: "1px solid rgba(0,0,0,0.09)", boxShadow: "0 4px 24px rgba(0,0,0,0.1)" }}>

                  {/* Service tabs */}
                  <div className="flex border-b" style={{ borderColor: "rgba(0,0,0,0.08)", overflowX: "auto" }}>
                    {cat.items.map((item, itemIdx) => (
                      <button key={item.id}
                        onClick={() => setActiveItem(itemIdx)}
                        className="flex-shrink-0 px-5 py-3.5 text-xs font-semibold whitespace-nowrap transition-all relative"
                        style={{
                          color: activeItem === itemIdx ? "#1a6eb5" : "rgba(0,0,0,0.4)",
                          background: activeItem === itemIdx ? "rgba(26,110,181,0.04)" : "transparent",
                        }}>
                        {item.label}
                        {activeItem === itemIdx && (
                          <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: "#1a6eb5" }} />
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Content: details + video */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-0">

                    {/* Left — service details */}
                    <div className="p-8" style={{ borderRight: "1px solid rgba(0,0,0,0.07)" }}>
                      <div className="flex items-center gap-3 mb-5">
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: "rgba(26,110,181,0.1)" }}>
                          <div style={{ transform: "scale(0.6)", transformOrigin: "center", filter: "brightness(0) saturate(100%) invert(27%) sepia(80%) saturate(500%) hue-rotate(192deg)" }}>
                            <SvcIcon iconKey={active.iconKey} size={44} />
                          </div>
                        </div>
                        <h3 className="font-bold text-base" style={{ color: "#111", letterSpacing: "-0.01em" }}>
                          {active.label}
                        </h3>
                      </div>

                      <p className="text-sm leading-relaxed mb-6" style={{ color: "rgba(0,0,0,0.55)", lineHeight: 1.75 }}>
                        {active.description}
                      </p>

                      <div className="space-y-2.5 mb-8">
                        {active.features.map((f, i) => (
                          <div key={i} className="flex items-center gap-2.5">
                            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#1a6eb5" }} />
                            <span className="text-sm" style={{ color: "rgba(0,0,0,0.6)" }}>{f}</span>
                          </div>
                        ))}
                      </div>

                      <Link href="/contact"
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90"
                        style={{ background: "#1a6eb5", color: "#fff" }}>
                        Demander un devis
                      </Link>
                    </div>

                    {/* Right — YouTube video */}
                    <div className="flex flex-col">
                      <div className="relative w-full" style={{ aspectRatio: "16/9" }}>
                        <iframe
                          key={active.youtubeId}
                          src={`https://www.youtube.com/embed/${active.youtubeId}?rel=0&modestbranding=1`}
                          title={active.label}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; xr-spatial-tracking; fullscreen"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                          className="absolute inset-0 w-full h-full"
                          style={{ border: "none" }}
                        />
                      </div>
                      <div className="px-6 py-4" style={{ background: "rgba(0,0,0,0.02)", borderTop: "1px solid rgba(0,0,0,0.06)" }}>
                        <p className="text-xs" style={{ color: "rgba(0,0,0,0.35)" }}>
                          Démonstration — <span className="font-medium" style={{ color: "rgba(0,0,0,0.5)" }}>{active.label}</span>
                        </p>
                      </div>
                    </div>

                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* CTA band */}
      <section className="py-14 px-6" style={{ background: "#1a3f7a" }}>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-bold text-white mb-3" style={{ fontSize: "clamp(1.5rem,3vw,2rem)", letterSpacing: "-0.02em" }}>
            Un projet en tête ?
          </h2>
          <p className="mb-8" style={{ color: "rgba(255,255,255,0.6)", fontSize: 16, lineHeight: 1.7 }}>
            Contactez-nous pour un devis personnalisé. Nous intervenons partout dans le monde.
          </p>
          <Link href="/contact"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-semibold text-sm transition-all hover:opacity-90"
            style={{ background: "#38b8e8", color: "#fff" }}>
            Demander un devis
          </Link>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-6" style={{ background: "#e8e8e4" }}>
        <div className="max-w-5xl mx-auto">
          <h2 className="text-xl font-bold mb-8" style={{ color: "#111", letterSpacing: "-0.01em" }}>
            Ce que disent nos clients
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="rounded-2xl p-6 bg-white"
                style={{ border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                <div className="flex gap-0.5 mb-3">
                  {[...Array(t.stars)].map((_, i) => (
                    <Star key={i} size={13} className="fill-current" style={{ color: "#f59e0b" }} />
                  ))}
                </div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: "rgba(0,0,0,0.55)" }}>"{t.text}"</p>
                <div>
                  <p className="text-sm font-semibold" style={{ color: "#111" }}>{t.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: "rgba(0,0,0,0.35)" }}>{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
