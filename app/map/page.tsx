"use client";
import { useEffect, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { getPhotos, type PhotoEntry } from "@/lib/photosData";
import { getVideos, type VideoEntry } from "@/lib/videoData";

const EsriMapSection = dynamic(
  () => import("@/components/sections/EsriMapSection"),
  { ssr: false, loading: () => <MapSkeleton /> }
);

function MapSkeleton() {
  return (
    <div className="w-full rounded-2xl animate-pulse"
      style={{ height: 640, background: "#e8e8e4", border: "1px solid rgba(0,0,0,0.07)" }}>
      <div className="w-full h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-t-black/40 border-black/10 animate-spin" />
          <span style={{ color: "rgba(0,0,0,0.3)", fontSize: 13 }}>Chargement de la carte…</span>
        </div>
      </div>
    </div>
  );
}

export default function MapPage() {
  const [photos, setPhotos]   = useState<PhotoEntry[]>([]);
  const [videos, setVideos]   = useState<VideoEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getPhotos(), getVideos()]).then(([p, v]) => {
      setPhotos(p);
      setVideos(v);
      setLoading(false);
    });
  }, []);

  const photosWithCoords = useMemo(() => photos.filter(p => p.coords), [photos]);
  const videosWithCoords = useMemo(() => videos.filter(v => v.coords), [videos]);

  const totalPoints = photosWithCoords.length + videosWithCoords.length;

  const countries = useMemo(() => {
    const set = new Set<string>();
    [...photos, ...videos].forEach(e => {
      const parts = e.place.split(",");
      const country = parts[parts.length - 1].trim();
      if (country) set.add(country);
    });
    return set.size;
  }, [photos, videos]);

  /* Recommendations : 4 featured items (photos first, then videos, interleaved) */
  const recommendations = useMemo(() => {
    const items: Array<{ type: "photo"; data: PhotoEntry } | { type: "video"; data: VideoEntry }> = [];
    const ph = photosWithCoords.slice(0, 3);
    const vi = videosWithCoords.slice(0, 3);
    const len = Math.max(ph.length, vi.length);
    for (let i = 0; i < len; i++) {
      if (ph[i]) items.push({ type: "photo", data: ph[i] });
      if (vi[i]) items.push({ type: "video", data: vi[i] });
    }
    return items.slice(0, 6);
  }, [photosWithCoords, videosWithCoords]);

  return (
    <main style={{ background: "#f4f3f0", minHeight: "100vh" }}>

      {/* ── Compact header ── */}
      <section className="pt-24 pb-5 px-6 max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-bold" style={{ fontSize: "clamp(1.25rem,2.5vw,1.75rem)", color: "#111", letterSpacing: "-0.02em" }}>
              Carte mondiale
              <span className="ml-3 font-normal text-sm" style={{ color: "rgba(0,0,0,0.35)", letterSpacing: 0 }}>
                — explorez en 360°
              </span>
            </h1>
          </div>
          {/* Stats inline */}
          <div className="flex items-center gap-5">
            <StatBlock loading={loading} value={totalPoints} label="lieux" color="#6d46f5" />
            <div className="w-px h-5" style={{ background: "rgba(0,0,0,0.12)" }} />
            <StatBlock loading={loading} value={photosWithCoords.length} label="photos" color="#16a34a" />
            <div className="w-px h-5" style={{ background: "rgba(0,0,0,0.12)" }} />
            <StatBlock loading={loading} value={videosWithCoords.length} label="vidéos" color="#dc2626" />
            <div className="w-px h-5" style={{ background: "rgba(0,0,0,0.12)" }} />
            <StatBlock loading={loading} value={countries} label="pays" color="#d97706" />
          </div>
        </div>
      </section>

      {/* ── Map ── */}
      <section className="px-6 pb-10 max-w-6xl mx-auto" style={{ isolation: "isolate" }}>
        <EsriMapSection panoramas={photosWithCoords} videos={videosWithCoords} height={640} />
      </section>

      {/* ── Recommendations ── */}
      <section className="px-6 pb-14 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-bold text-lg" style={{ color: "#111", letterSpacing: "-0.01em" }}>
              À découvrir
            </h2>
            <p className="text-sm mt-0.5" style={{ color: "rgba(0,0,0,0.4)" }}>
              Les expériences immersives les plus récentes
            </p>
          </div>
          <Link href="/photos"
            className="text-xs font-medium px-4 py-2 rounded-xl transition-all"
            style={{ background: "rgba(0,0,0,0.06)", color: "rgba(0,0,0,0.5)" }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(0,0,0,0.1)"; (e.currentTarget as HTMLElement).style.color = "#111"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(0,0,0,0.06)"; (e.currentTarget as HTMLElement).style.color = "rgba(0,0,0,0.5)"; }}>
            Tout voir →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden animate-pulse bg-white/70"
                style={{ border: "1px solid rgba(0,0,0,0.06)" }}>
                <div className="aspect-[3/4] bg-black/6" />
                <div className="p-3 space-y-2">
                  <div className="h-2.5 w-4/5 rounded bg-black/8" />
                  <div className="h-2 w-3/5 rounded bg-black/5" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {recommendations.map((item, i) =>
              item.type === "photo"
                ? <RecoPhotoCard key={`p-${item.data.id}`} photo={item.data} rank={i + 1} />
                : <RecoVideoCard key={`v-${item.data.id}`} video={item.data} rank={i + 1} />
            )}
          </div>
        )}
      </section>

    </main>
  );
}

/* ── Sub-components ────────────────────────────────────────── */

function StatBlock({ loading, value, label, color }: { loading: boolean; value: number; label: string; color: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      {loading
        ? <div className="h-5 w-6 rounded animate-pulse bg-black/10" />
        : <span className="text-xl font-bold" style={{ color }}>{value}</span>}
      <span className="text-xs" style={{ color: "rgba(0,0,0,0.4)" }}>{label}</span>
    </div>
  );
}


/* Recommendation cards — portrait format, compact */
function RecoPhotoCard({ photo: p, rank }: { photo: PhotoEntry; rank: number }) {
  return (
    <Link href={`/photos/${p.id}`}
      className="group block rounded-2xl overflow-hidden bg-white"
      style={{ border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 2px 10px rgba(0,0,0,0.06)", transition: "transform 0.2s, box-shadow 0.2s" }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "none"; (e.currentTarget as HTMLElement).style.boxShadow = "0 2px 10px rgba(0,0,0,0.06)"; }}>
      <div className="relative overflow-hidden" style={{ aspectRatio: "3/4" }}>
        <img src={p.thumbnail} alt={p.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 55%)" }} />
        <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-bold"
          style={{ background: "rgba(22,163,74,0.9)", color: "#fff" }}>
          360°
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-2.5">
          <p className="text-white text-[11px] font-semibold leading-tight line-clamp-2">{p.title}</p>
          <p className="text-white/60 text-[10px] mt-0.5 line-clamp-1">{p.place}</p>
        </div>
      </div>
    </Link>
  );
}

function RecoVideoCard({ video: v, rank }: { video: VideoEntry; rank: number }) {
  return (
    <Link href={`/videos/${v.id}`}
      className="group block rounded-2xl overflow-hidden bg-white"
      style={{ border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 2px 10px rgba(0,0,0,0.06)", transition: "transform 0.2s, box-shadow 0.2s" }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "none"; (e.currentTarget as HTMLElement).style.boxShadow = "0 2px 10px rgba(0,0,0,0.06)"; }}>
      <div className="relative overflow-hidden" style={{ aspectRatio: "3/4" }}>
        <img src={v.thumbnail} alt={v.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 55%)" }} />
        <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-bold"
          style={{ background: "rgba(220,38,38,0.9)", color: "#fff" }}>
          ▶
        </div>
        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: "rgba(220,38,38,0.9)", boxShadow: "0 0 0 3px rgba(220,38,38,0.2)" }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="white"><polygon points="2,1 9,5 2,9"/></svg>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-2.5">
          <p className="text-white text-[11px] font-semibold leading-tight line-clamp-2">{v.title}</p>
          <p className="text-white/60 text-[10px] mt-0.5 line-clamp-1">{v.place}</p>
        </div>
      </div>
    </Link>
  );
}

