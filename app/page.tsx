"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { news } from "@/lib/data";
import { getVideos, type VideoEntry } from "@/lib/videoData";
import { getPhotos, type PhotoEntry } from "@/lib/photosData";
import { getServicesCategories, ICON_PATHS, type CategoryData, type IconKey } from "@/lib/servicesData";
import {
  ArrowRight, Images, MapPin, ChevronRight, Star,
} from "lucide-react";

const HeroCarousel   = dynamic(() => import("@/components/ui/HeroCarousel"),        { ssr: false });
const VideosSection  = dynamic(() => import("@/components/sections/VideosSection"),  { ssr: false });
const EsriMapSection = dynamic(() => import("@/components/sections/EsriMapSection"), { ssr: false });


function SvcIcon({ iconKey, size = 36 }: { iconKey: IconKey; size?: number }) {
  return (
    <svg viewBox="0 0 48 48" fill="white" width={size} height={size}>
      <path d={ICON_PATHS[iconKey]} />
    </svg>
  );
}

const ALBUMS = [
  { id: "1", name: "Maroc Sauvage",        count: 48,  cover: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80", tag: "Nouveau" },
  { id: "2", name: "Asie du Sud-Est",      count: 124, cover: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80", tag: "" },
  { id: "3", name: "Islande — Feu & Glace",count: 67,  cover: "https://images.unsplash.com/photo-1520769945061-0a448c463865?w=800&q=80", tag: "" },
  { id: "4", name: "Patagonie",            count: 89,  cover: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80", tag: "Populaire" },
  { id: "5", name: "Cités Médiévales",     count: 203, cover: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=800&q=80", tag: "" },
  { id: "6", name: "Océan Indien",         count: 55,  cover: "https://images.unsplash.com/photo-1499363536502-87642509e31b?w=800&q=80", tag: "" },
  { id: "7", name: "Japon — Quatre saisons",count: 176,cover: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80", tag: "" },
  { id: "8", name: "Afrique — Grands espaces",count:91,cover: "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=800&q=80", tag: "Nouveau" },
];

const TESTIMONIALS = [
  { name: "Sophie M.",  role: "Directrice Hôtel Bellevue",   text: "Travail exceptionnel, nos réservations ont augmenté de 40%.", stars: 5 },
  { name: "Karim B.",   role: "Agence Immobilière Atlas",     text: "Nos clients visitent les biens en 360° avant de se déplacer.", stars: 5 },
  { name: "Laura T.",   role: "Musée d'Art Moderne",          text: "Notre exposition a touché des milliers de visiteurs worldwide.", stars: 5 },
];

export default function HomePage() {
  const [photos, setPhotos]       = useState<PhotoEntry[]>([]);
  const [videos, setVideos]       = useState<VideoEntry[]>([]);
  const [services, setServices]   = useState<CategoryData[]>([]);

  useEffect(() => {
    getPhotos().then(setPhotos);
    getVideos().then(setVideos);
    setServices(getServicesCategories());
  }, []);

  const totalViews = photos.length * 1200;

  return (
    <div style={{ background: "var(--bg)" }}>

      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <HeroCarousel totalViews={totalViews} totalCount={photos.length} />

      {/* ─── VIDEOS 4K / 360 VR ──────────────────────────────────────────── */}
      <section className="py-20" style={{ background: "var(--surface)" }}>
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-px" style={{ background: "var(--primary)" }} />
                <span className="text-xs uppercase tracking-[0.25em] font-medium" style={{ color: "var(--primary)" }}>
                  Vidéo immersive
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: "var(--font-outfit)", color: "var(--text)" }}>
                Explorer le monde
              </h2>
              <p className="text-base mt-2" style={{ color: "var(--text-3)" }}>Vidéo 4K&nbsp;/&nbsp;360° VR</p>
            </div>
            <Link href="/videos"
              className="hidden sm:flex items-center gap-1.5 text-sm transition-colors hover:opacity-80"
              style={{ color: "var(--text-3)" }}>
              Toutes les vidéos <ArrowRight size={13} />
            </Link>
          </div>
          <VideosSection videos={videos} />
        </div>
      </section>

      {/* ─── PHOTOS 360° ─────────────────────────────────────────────────── */}
      <section className="py-20" style={{ background: "var(--bg)", borderTop: "1px solid var(--border-l)" }}>
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-px" style={{ background: "#1a6b3a" }} />
                <span className="text-xs uppercase tracking-[0.25em] font-medium" style={{ color: "#1a6b3a" }}>
                  Panoramas interactifs
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: "var(--font-outfit)", color: "var(--text)" }}>
                Photos 360°
              </h2>
              <p className="text-base mt-2" style={{ color: "var(--text-3)" }}>Panoramas ultra haute résolution — 4 coins du globe</p>
            </div>
            <Link href="/photos"
              className="hidden sm:flex items-center gap-1.5 text-sm transition-colors hover:opacity-80"
              style={{ color: "var(--text-3)" }}>
              Voir tout <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {photos.slice(0, 8).map(p => (
              <Link key={p.id} href={`/photos/${p.id}`}
                className="group relative rounded-xl overflow-hidden block"
                style={{ aspectRatio: "1/1", boxShadow: "0 2px 16px rgba(10,50,20,0.08)" }}>
                <img src={p.thumbnail} alt={p.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold text-white"
                  style={{ background: "#1a6b3a" }}>{p.resolution}</div>
                <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-white font-semibold text-xs line-clamp-1">{p.title}</p>
                  <p className="flex items-center gap-1 text-white/60 text-[10px] mt-0.5">
                    <MapPin size={8} /> {p.place}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link href="/photos"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-colors hover:opacity-90"
              style={{ border: "1px solid var(--border)", color: "var(--text-2)" }}>
              Voir toutes les photos 360° <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── WORLD MAP ───────────────────────────────────────────────────── */}
      <section className="py-20" style={{ background: "var(--surface)", borderTop: "1px solid var(--border-l)" }}>
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-px" style={{ background: "var(--primary)" }} />
                <span className="text-xs uppercase tracking-[0.25em] font-medium" style={{ color: "var(--primary)" }}>
                  Géolocalisation
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: "var(--font-outfit)", color: "var(--text)" }}>
                World Map
              </h2>
              <p className="text-base mt-2" style={{ color: "var(--text-3)" }}>
                LineUp VR — Shooting Locations ·&nbsp;
                <span style={{ color: "var(--text-4)" }}>{photos.length} photos · {videos.length} vidéos</span>
              </p>
            </div>
            <Link href="/map"
              className="hidden sm:flex items-center gap-1.5 text-sm transition-colors hover:opacity-80"
              style={{ color: "var(--text-3)" }}>
              Carte interactive <ArrowRight size={13} />
            </Link>
          </div>
          <EsriMapSection panoramas={photos} videos={videos} />
        </div>
      </section>

      {/* ─── PHOTOGALLERY ────────────────────────────────────────────────── */}
      <section className="py-20" style={{ background: "var(--bg)", borderTop: "1px solid var(--border-l)" }}>
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-px" style={{ background: "#c45c10" }} />
                <span className="text-xs uppercase tracking-[0.25em] font-medium" style={{ color: "#c45c10" }}>
                  Archives
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: "var(--font-outfit)", color: "var(--text)" }}>
                Photogallery
              </h2>
              <p className="text-base mt-2" style={{ color: "var(--text-3)" }}>+1 200 photos classées par albums et destinations</p>
            </div>
            <Link href="/galerie"
              className="hidden sm:flex items-center gap-1.5 text-sm transition-colors hover:opacity-80"
              style={{ color: "var(--text-3)" }}>
              Parcourir <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {ALBUMS.map(a => (
              <Link key={a.id} href="/galerie"
                className="group rounded-2xl overflow-hidden block"
                style={{ background: "#ffffff", border: "1px solid #f0d8c0", boxShadow: "0 2px 12px rgba(100,40,0,0.07)" }}>
                <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
                  <img src={a.cover} alt={a.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  {a.tag && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                      style={{ background: "#c45c10" }}>{a.tag}</span>
                  )}
                </div>
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-xs" style={{ color: "#2a1a0a" }}>{a.name}</p>
                    <p className="text-[10px] mt-0.5" style={{ color: "#8a6a50" }}>{a.count} photos</p>
                  </div>
                  <Images size={13} style={{ color: "#c0a080" }} />
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link href="/galerie"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-colors hover:opacity-90"
              style={{ border: "1px solid var(--border)", color: "var(--text-2)" }}>
              Ouvrir la galerie complète <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── SERVICES ────────────────────────────────────────────────────── */}
      <section className="py-20" style={{ background: "var(--surface)", borderTop: "1px solid var(--border-l)" }}>
        <div className="max-w-7xl mx-auto px-5">
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="w-6 h-px" style={{ background: "var(--primary)" }} />
              <span className="text-xs uppercase tracking-[0.25em] font-medium" style={{ color: "var(--primary)" }}>
                Ce que nous offrons
              </span>
              <span className="w-6 h-px" style={{ background: "var(--primary)" }} />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: "var(--font-outfit)", color: "var(--text)" }}>
              Nos Services
            </h2>
            <p className="text-base mt-3 max-w-xl mx-auto" style={{ color: "var(--text-3)" }}>
              De la capture à la diffusion — LineUp VR accompagne vos projets immersifs de A à Z.
            </p>
          </div>

          <div className="space-y-8 mb-10">
            {services.map(cat => (
              <div key={cat.id}>
                <h3 className="text-sm font-semibold mb-4" style={{ color: "#1a6eb5", letterSpacing: "-0.01em" }}>
                  {cat.title}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {cat.items.map(item => (
                    <Link key={item.id} href="/services"
                      className="group relative overflow-hidden rounded-xl block"
                      style={{ aspectRatio: "4/3", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
                      <img src={item.image} alt={item.label}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy" />
                      <div className="absolute inset-0"
                        style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.12) 50%, rgba(0,0,0,0.7) 100%)" }} />
                      <div className="absolute inset-0 flex items-center justify-center pb-7"
                        style={{ filter: "drop-shadow(0 2px 5px rgba(0,0,0,0.45))" }}>
                        <SvcIcon iconKey={item.iconKey} size={36} />
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center py-2 px-1.5"
                        style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(2px)" }}>
                        <span className="text-white font-bold text-center leading-tight"
                          style={{ fontSize: "clamp(7px,0.9vw,10px)", letterSpacing: "0.04em" }}>
                          {item.label}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Témoignages */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="rounded-2xl p-5"
                style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
                <div className="flex mb-2">
                  {[...Array(t.stars)].map((_, i) => (
                    <Star key={i} size={12} className="fill-current" style={{ color: "#f59e0b" }} />
                  ))}
                </div>
                <p className="text-sm leading-relaxed mb-3" style={{ color: "var(--text-2)" }}>"{t.text}"</p>
                <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{t.name}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>{t.role}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link href="/services"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-colors hover:opacity-90"
              style={{ background: "var(--primary)", color: "white" }}>
              Voir tous nos services <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── STATS ───────────────────────────────────────────────────────── */}
      <section className="py-16" style={{ background: "var(--bg)", borderTop: "1px solid var(--border-l)" }}>
        <div className="max-w-7xl mx-auto px-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: `${photos.length}+`, label: "Photos 360°" },
              { value: `${(totalViews / 1000).toFixed(0)}k+`, label: "Visiteurs virtuels" },
              { value: "8K", label: "Résolution max" },
              { value: "100%", label: "Compatible VR" },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-4xl font-bold mb-1.5" style={{ fontFamily: "var(--font-outfit)", color: "var(--primary)" }}>
                  {value}
                </div>
                <div className="text-sm" style={{ color: "var(--text-3)" }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── NEWS ────────────────────────────────────────────────────────── */}
      <section className="py-16" style={{ background: "var(--surface)", borderTop: "1px solid var(--border-l)" }}>
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-px" style={{ background: "var(--primary)" }} />
                <span className="text-xs uppercase tracking-[0.25em] font-medium" style={{ color: "var(--primary)" }}>
                  Actualités
                </span>
              </div>
              <h2 className="text-2xl font-bold" style={{ fontFamily: "var(--font-outfit)", color: "var(--text)" }}>
                Nouvelles
              </h2>
            </div>
            <Link href="/nouvelles"
              className="flex items-center gap-1.5 text-sm transition-colors hover:opacity-80"
              style={{ color: "var(--text-3)" }}>
              Tout voir <ArrowRight size={13} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {news.map(item => (
              <Link key={item.id} href={`/nouvelles/${item.id}`} className="group block">
                <div className="rounded-xl overflow-hidden mb-3" style={{ aspectRatio: "16/9", background: "var(--panel)" }}>
                  <img src={item.image} alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <span className="text-[10px] uppercase tracking-widest" style={{ color: "var(--primary)" }}>
                  {item.category}
                </span>
                <h3 className="text-sm font-semibold mt-1 line-clamp-2 transition-colors" style={{ color: "var(--text)" }}>
                  {item.title}
                </h3>
                <p className="text-xs mt-1.5" style={{ color: "var(--text-4)" }}>{item.date}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── VR CTA ──────────────────────────────────────────────────────── */}
      <section className="py-20" style={{ background: "var(--bg)" }}>
        <div className="max-w-7xl mx-auto px-5">
          <div className="rounded-2xl overflow-hidden relative p-12 text-center"
            style={{
              background: "linear-gradient(135deg, var(--primary) 0%, #0d2560 60%, #1a3a7a 100%)",
            }}>
            <div className="text-6xl mb-6" style={{ animation: "float-up 4s ease-in-out infinite" }}>🥽</div>
            <h2 className="text-white text-4xl font-bold mb-4" style={{ fontFamily: "var(--font-outfit)" }}>
              Expérience VR Totale
            </h2>
            <p className="text-white/70 text-lg max-w-xl mx-auto mb-8">
              Compatibles Meta Quest, Apple Vision Pro, Google Cardboard — vivez chaque panorama en réalité virtuelle immersive.
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap mb-8">
              {["Meta Quest", "Apple Vision Pro", "Google Cardboard", "WebXR"].map(d => (
                <span key={d} className="px-4 py-2 rounded-full text-white/70 text-sm"
                  style={{ border: "1px solid rgba(255,255,255,0.25)" }}>
                  {d}
                </span>
              ))}
            </div>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <Link href="/services"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-colors hover:opacity-90"
                style={{ background: "#ffffff", color: "var(--primary)" }}>
                Voir nos services <ArrowRight size={13} />
              </Link>
              <Link href="/tarifs"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-colors"
                style={{ border: "1px solid rgba(255,255,255,0.3)", color: "white" }}>
                Nos tarifs <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
