"use client";

import { panoramas } from "@/lib/data";
import { notFound } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import PanoramaCard from "@/components/ui/PanoramaCard";
import {
  ArrowLeft, Share2, MapPin, Eye, Calendar,
  Tag, ChevronRight, Globe
} from "lucide-react";

const PanoramaViewer = dynamic(() => import("@/components/ui/PanoramaViewer"), { ssr: false });

export default function PanoramaPage({ params }: { params: { id: string } }) {
  const { id }  = params;
  const pano    = panoramas.find(p => p.id === id);
  if (!pano) notFound();

  const related = panoramas.filter(p => p.id !== id && (p.category === pano.category || p.country === pano.country)).slice(0, 4);

  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    try {
      if (navigator.share) await navigator.share({ title: pano.title, url: window.location.href });
      else await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-ink">

      {/* Back bar */}
      <div className="fixed top-16 left-0 right-0 z-30 px-5 py-2.5 flex items-center justify-between"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <Link href="/destinations" className="flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors">
          <ArrowLeft size={15} /> Retour
        </Link>
        <div className="flex items-center gap-2">
          <button onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-white/60 hover:text-white border border-white/10 hover:border-white/25 transition-all">
            <Share2 size={12} /> {shared ? "Copié !" : "Partager"}
          </button>
          <Link href="/map"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-white/60 hover:text-white border border-white/10 hover:border-white/25 transition-all">
            <Globe size={12} /> Carte
          </Link>
          <span className="px-3 py-1.5 rounded-lg text-xs font-bold text-black bg-white">🥽 VR</span>
        </div>
      </div>

      {/* Viewer — full width, tall */}
      <div className="pt-28" style={{ background: "#000" }}>
        <div className="w-full" style={{ height: "calc(100vh - 7rem)" }}>
          <PanoramaViewer
            panoramaUrl={pano.panoramaUrl ?? pano.thumbnail}
            fallbackUrl={pano.thumbnail}
            title={pano.title}
            hotspots={[
              { x: 40, y: 50, label: pano.subtitle, type: "info" },
              { x: 65, y: 45, label: `${pano.location}, ${pano.country}`, type: "info" },
            ]}
            autoRotate
            height="100%"
          />
        </div>
      </div>

      {/* Info section */}
      <div className="max-w-7xl mx-auto px-5 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* Main info */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-bold text-black bg-white">360°</span>
                {pano.new && <span className="px-2.5 py-1 rounded-md text-[10px] font-bold text-black bg-emerald-400">NEW</span>}
                <span className="text-white/35 text-xs capitalize">{pano.category}</span>
              </div>
              <h1 className="text-4xl font-bold text-white leading-tight" style={{ fontFamily: "var(--font-outfit)" }}>
                {pano.title}
              </h1>
              <p className="text-white/50 text-lg mt-1">{pano.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-sm text-white/45">
              <span className="flex items-center gap-1.5"><MapPin size={13} />{pano.location}, {pano.country}</span>
              <span className="flex items-center gap-1.5"><Eye size={13} />{pano.views.toLocaleString()} vues</span>
              <span className="flex items-center gap-1.5"><Calendar size={13} />{pano.year}</span>
            </div>

            <p className="text-white/60 text-base leading-relaxed">{pano.description}</p>

            <div className="flex items-center gap-2 flex-wrap">
              <Tag size={13} className="text-white/30" />
              {pano.tags.map(tag => (
                <span key={tag} className="px-3 py-1 rounded-full text-xs text-white/50 border border-white/10">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Location card */}
            <div className="p-5 rounded-2xl" style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)" }}>
              <h3 className="text-white/50 text-xs uppercase tracking-widest mb-4">Localisation</h3>
              <div className="space-y-3">
                {[
                  { label: "Lieu",      value: pano.location },
                  { label: "Pays",      value: pano.country },
                  { label: "Continent", value: pano.continent },
                  { label: "Coords",    value: `${pano.coords.lat.toFixed(2)}°, ${pano.coords.lng.toFixed(2)}°` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-white/35 text-xs">{label}</span>
                    <span className="text-white/80 text-xs font-medium">{value}</span>
                  </div>
                ))}
              </div>
              <Link href="/map"
                className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold text-white border border-white/15 hover:bg-white/8 transition-colors">
                <Globe size={13} /> Voir sur la carte
              </Link>
            </div>

            {/* VR card */}
            <div className="p-5 rounded-2xl text-center" style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="text-4xl mb-3">🥽</div>
              <div className="text-white text-sm font-semibold mb-1">Mode VR disponible</div>
              <div className="text-white/40 text-xs mb-4">Meta Quest · Apple Vision · Cardboard</div>
              <button className="w-full py-2.5 rounded-xl text-xs font-bold text-black bg-white hover:bg-white/90 transition-colors">
                Lancer en VR
              </button>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-16 pt-12 border-t border-white/5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>
                Panoramas similaires
              </h2>
              <Link href="/destinations" className="flex items-center gap-1 text-white/40 text-sm hover:text-white transition-colors">
                Tous <ChevronRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {related.map(p => <PanoramaCard key={p.id} {...p} size="md" />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
