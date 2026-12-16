"use client";
import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Play, ArrowRight, ChevronLeft, ChevronRight, Globe, Eye } from "lucide-react";
import { getActiveHeroSlides } from "@/lib/heroStore";
import { defaultHeroSlides } from "@/lib/heroData";
import type { HeroSlide } from "@/lib/heroData";

// PSV ne peut tourner que côté client
const Hero360Viewer = dynamic(() => import("./Hero360Viewer"), { ssr: false });

const INTERVAL = 7000;

interface Props { totalViews: number; totalCount: number }

export default function HeroCarousel({ totalViews, totalCount }: Props) {
  const [slides, setSlides] = useState<HeroSlide[]>(
    defaultHeroSlides.filter(s => s.active).sort((a, b) => a.order - b.order)
  );
  const [idx,   setIdx]  = useState(0);
  const [ready, setReady] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  // Charger depuis localStorage
  useEffect(() => {
    const stored = getActiveHeroSlides();
    if (stored.length > 0) setSlides(stored);
  }, []);

  const go = (next: number) => {
    clearTimeout(timerRef.current);
    setIdx((next + slides.length) % slides.length);
  };

  // Auto-avance
  useEffect(() => {
    if (!ready || slides.length <= 1) return;
    timerRef.current = setTimeout(() => go(idx + 1), INTERVAL);
    return () => clearTimeout(timerRef.current);
  }, [idx, ready, slides.length]);

  if (slides.length === 0) return null;
  const slide = slides[idx];

  return (
    <section className="relative h-[65vh] min-h-[420px] flex items-end overflow-hidden pt-16"
      style={{ background: "#000" }}>

      {/* ── Lecteur 360° PSV (fond sphérique) ── */}
      <Hero360Viewer
        key="hero-psv"
        panoramaUrl={slide.thumbnail}
        onReady={() => setReady(true)}
      />

      {/* ── Gradients UI au-dessus du viewer ── */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 10 }}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />
      </div>

      {/* ── Loading overlay ── */}
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center" style={{ zIndex: 20, background: "#000" }}>
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-white/15 border-t-white/60 rounded-full animate-spin" />
            <span className="text-white/30 text-xs uppercase tracking-widest">Chargement 360°…</span>
          </div>
        </div>
      )}

      {/* ── Stats (sous la navbar) ── */}
      <div className="absolute top-20 left-0 right-0" style={{ zIndex: 20 }}>
        <div className="max-w-7xl mx-auto px-5 flex items-center gap-6 text-white/40 text-xs">
          <span className="flex items-center gap-1.5"><Globe size={11} />{totalCount} panoramas</span>
          <span className="flex items-center gap-1.5"><Eye size={11} />{(totalViews / 1000).toFixed(0)}k vues</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            360° · Auto-rotate
          </span>
        </div>
      </div>

      {/* ── Contenu bas ── */}
      <div className="relative w-full max-w-7xl mx-auto px-5 pb-12" style={{ zIndex: 20 }}>
        <div className="max-w-xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-white/50 text-xs uppercase tracking-[0.25em] font-medium">
              360° Sphérique · {slide.continent}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3 leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-outfit)" }}>
            Travelling the World
            <span className="block text-white/35">en 360°</span>
          </h1>

          <p className="text-white/45 text-sm mb-6 max-w-sm leading-relaxed">
            Explorez les destinations les plus spectaculaires en panoramas sphériques.
          </p>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Link href="/destinations"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors">
              <Play size={12} className="fill-current" /> Explorer en 360°
            </Link>
            <Link href="/destinations"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors"
              style={{ border: "1px solid rgba(255,255,255,0.2)" }}>
              Tous les panoramas <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Slide info — bas droite */}
        <div className="absolute bottom-12 right-5 text-right hidden md:block pointer-events-none">
          <div className="text-white/30 text-[10px] uppercase tracking-[0.2em] mb-0.5 font-medium">
            {String(idx + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </div>
          <div className="text-white/80 text-sm font-semibold">{slide.title}</div>
          <div className="text-white/35 text-xs mt-0.5">{slide.location}, {slide.country}</div>
        </div>
      </div>


      {/* ── Prev / Next ── */}
      {slides.length > 1 && (
        <>
          <button onClick={() => go(idx - 1)}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/15 transition-all"
            style={{ zIndex: 20, border: "1px solid rgba(255,255,255,0.15)" }}>
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => go(idx + 1)}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/15 transition-all"
            style={{ zIndex: 20, border: "1px solid rgba(255,255,255,0.15)" }}>
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* ── Points de navigation ── */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2" style={{ zIndex: 20 }}>
        {slides.map((_, i) => (
          <button key={i} onClick={() => go(i)}
            className="transition-all duration-300 rounded-full"
            style={{
              width:      i === idx ? 28 : 6,
              height:     6,
              background: i === idx ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.25)",
            }} />
        ))}
      </div>
    </section>
  );
}
