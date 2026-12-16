"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, MapPin, Heart, Share2,
  Globe2, Camera, ChevronRight, Settings, Info, X, Star, Send, CheckCircle2, User, ShoppingCart,
} from "lucide-react";
import { getPhotos, type PhotoEntry } from "@/lib/photosData";
import { getPhotoComments, savePhotoComment, savePhotoOrder } from "@/lib/commentsStore";

export default function PhotoViewerPage() {
  const params   = useParams();
  const id       = params?.id as string;

  const [photo, setPhoto]     = useState<PhotoEntry | null>(null);
  const [photos, setPhotos]   = useState<PhotoEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked]       = useState(false);
  const [copied, setCopied]     = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [psvReady, setPsvReady]       = useState(false);
  const [playing, setPlaying]         = useState(false);
  const [muted, setMuted]             = useState(false);
  const [autorotating, setAutorotating]   = useState(true);
  const [zoomLevel, setZoomLevel]         = useState(50);
  const [showGallery, setShowGallery]     = useState(false);
  const [resolvedTrackUrl, setResolvedTrackUrl] = useState<string>("");
  const [comments, setComments]         = useState<{ id: string; name: string; rating: number; text: string; date: string; avatar: string }[]>([]);
  const [commentForm, setCommentForm]   = useState({ name: "", email: "", text: "", rating: 5 });
  const [commentSent, setCommentSent]   = useState(false);
  const [hoverStar, setHoverStar]       = useState(0);
  const [showOrder, setShowOrder]       = useState(false);
  const [orderForm, setOrderForm]       = useState({ name: "", email: "", phone: "", format: "Haute résolution", usage: "Personnel", message: "" });
  const [orderSent, setOrderSent]       = useState(false);

  const containerRef  = useRef<HTMLDivElement>(null);
  const viewerRef     = useRef<any>(null);
  const audioRef      = useRef<HTMLAudioElement>(null);
  const autorotPlugin = useRef<any>(null);

  /* ── Load photo data ──────────────────────────────────────── */
  useEffect(() => {
    setPsvReady(false);
    setPlaying(false);
    setResolvedTrackUrl("");
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }

    (async () => {
      const all   = await getPhotos();
      setPhotos(all);
      const found = all.find(p => p.id === id) ?? null;
      setPhoto(found);
      setLoading(false);

      if (found?.trackUrl) setResolvedTrackUrl(found.trackUrl);

      const stored = (await getPhotoComments())
        .filter(c => c.photoId === id && c.status === "approved")
        .map(c => ({
          id: c.id, name: c.name, rating: c.rating, text: c.text,
          date: new Date(c.date).toLocaleDateString("fr-FR"),
          avatar: (c.name[0] ?? "A").toUpperCase(),
        }));
      setComments(stored);
    })();
  }, [id]);

  /* ── Init PSV ────────────────────────────────────────────── */
  useEffect(() => {
    if (!photo?.panoramaUrl || !containerRef.current) return;

    let viewer: any = null;
    // L'initialisation est asynchrone : si l'effet est nettoyé pendant les imports
    // (double montage de React, changement de photo), on abandonne cette instance
    // pour ne jamais créer deux visionneuses dans le même conteneur.
    let cancelled = false;

    const init = async () => {
      const { resolvePhotoMedia } = await import("@/lib/photosData");
      const resolved = await resolvePhotoMedia(photo);
      if (cancelled || !resolved.panoramaUrl) return;

      const { Viewer }            = await import("@photo-sphere-viewer/core");
      const { MarkersPlugin }     = await import("@photo-sphere-viewer/markers-plugin");
      const { CompassPlugin }     = await import("@photo-sphere-viewer/compass-plugin");
      const { AutorotatePlugin }  = await import("@photo-sphere-viewer/autorotate-plugin");
      if (cancelled || !containerRef.current) return;

      // Détruit une éventuelle instance précédente et vide le conteneur
      if (viewerRef.current) {
        try { viewerRef.current.destroy(); } catch (_) {}
        viewerRef.current = null;
      }
      containerRef.current.innerHTML = "";

      // CSS (load once)
      const loadCss = (href: string, id: string) => {
        if (document.getElementById(id)) return;
        const l = document.createElement("link");
        l.id = id; l.rel = "stylesheet"; l.href = href;
        document.head.appendChild(l);
      };
      loadCss("https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core/index.min.css",            "psv-core-css");
      loadCss("https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin/index.min.css",    "psv-markers-css");
      loadCss("https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/compass-plugin/index.min.css",    "psv-compass-css");
      loadCss("https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/autorotate-plugin/index.min.css", "psv-autorotate-css");

      // HTML pour chaque type de marker
      const markerHtml = (m: any) => {
        switch (m.type) {
          case "arrow":    return `<div class="psv-arrow-marker">▶</div>`;
          case "link":     return `<div class="psv-link-marker">🔗</div>`;
          case "pin":      return `<div class="psv-pin-marker" style="--pin-color:${m.pinColor ?? "#38b8e8"}">📍</div>`;
          case "text":     return `<div class="psv-text-marker">${m.content || m.title}</div>`;
          case "hotspot":  return `<div class="psv-hotspot-marker"><span></span></div>`;
          case "waypoint": return `<div class="psv-waypoint-marker">${m.waypointIndex ?? 1}</div>`;
          default:         return `<div class="psv-info-marker">ℹ</div>`;
        }
      };

      // Markers from photo data
      const markers = (resolved.markers ?? []).map(m => ({
        id:       m.id,
        position: { yaw: m.yaw, pitch: m.pitch },
        html:     markerHtml(m),
        anchor:   "bottom center",
        tooltip:  { content: `<b>${m.title}</b>${m.content ? `<br/><span style="opacity:.7;font-size:12px">${m.content}</span>` : ""}`, trigger: "hover" },
        data:     { linkedSceneId: m.linkedSceneId },
      }));

      viewer = new Viewer({
        container:  containerRef.current!,
        panorama:   resolved.panoramaUrl,
        navbar:     false,
        caption:    `${resolved.title} — <em>${resolved.place}</em>`,
        loadingImg: resolved.thumbnail,
        defaultYaw: 0,
        defaultPitch: 0,
        mousewheel: false,
        plugins: [
          [AutorotatePlugin, { autostartDelay: 1500, autostartOnIdle: true, idleDelay: 4000 }],
          [MarkersPlugin, { markers }],
          [CompassPlugin, { size: "80px" }],
        ],
      });

      autorotPlugin.current = viewer.getPlugin(AutorotatePlugin);

      // Sync état autorotate
      autorotPlugin.current?.addEventListener("autorotate", ({ autorotating: a }: any) => {
        setAutorotating(a);
      });

      // Sync zoom level
      viewer.addEventListener("zoom-updated", ({ zoomLevel: z }: any) => {
        setZoomLevel(Math.round(z));
      });

      // Click on link marker → navigate to linked scene
      const markersPlugin: any = viewer.getPlugin(MarkersPlugin);
      markersPlugin?.addEventListener("select-marker", ({ marker }: any) => {
        const linkedId = marker.data?.linkedSceneId;
        if (linkedId) {
          window.location.href = `/photos/${linkedId}`;
        }
      });

      viewerRef.current = viewer;
      setAutorotating(true);
      setPsvReady(true);
    };

    init().catch(console.error);

    return () => {
      cancelled = true;
      if (viewer) {
        try { viewer.destroy(); } catch (_) {}
        if (viewerRef.current === viewer) viewerRef.current = null;
        viewer = null;
      }
      if (viewerRef.current) {
        try { viewerRef.current.destroy(); } catch (_) {}
        viewerRef.current = null;
      }
    };
  }, [photo]);

  const submitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo) return;
    savePhotoOrder({
      photoId: photo.id, photoTitle: photo.title,
      name: orderForm.name, email: orderForm.email, phone: orderForm.phone,
      format: orderForm.format, usage: orderForm.usage, message: orderForm.message,
    });
    setOrderSent(true);
  };

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentForm.text.trim() || !photo) return;
    savePhotoComment({
      photoId: photo.id, photoTitle: photo.title,
      name: commentForm.name || "Anonyme", email: commentForm.email,
      rating: commentForm.rating, text: commentForm.text,
    });
    setCommentForm({ name: "", email: "", text: "", rating: 5 });
    setCommentSent(true);
    setTimeout(() => setCommentSent(false), 3000);
  };

  const handleShare = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch (_) {}
  };

  const currentIdx = photos.findIndex(p => p.id === id);
  const prevPhoto  = currentIdx > 0 ? photos[currentIdx - 1] : null;
  const nextPhoto  = currentIdx < photos.length - 1 ? photos[currentIdx + 1] : null;
  const suggested  = photos.filter(p => p.id !== id).slice(0, 4);

  /* ── Loading / Not found ──────────────────────────────────── */
  if (loading) return (
    <div className="flex items-center justify-center" style={{ background: "#080c12", minHeight: "100vh" }}>
      <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-white/60 animate-spin" />
    </div>
  );

  if (!photo) return (
    <div className="flex flex-col items-center justify-center gap-4" style={{ background: "var(--bg)", minHeight: "100vh", paddingTop: "88px" }}>
      <Camera size={40} style={{ color: "var(--text-4)" }} />
      <p style={{ color: "var(--text-3)" }}>Photo introuvable</p>
      <Link href="/photos" className="text-sm font-medium" style={{ color: "var(--primary)" }}>Retour aux photos</Link>
    </div>
  );

  return (
    <main style={{ background: "#080c12", minHeight: "100vh", paddingTop: "72px" }}>

      {/* ── Barre contrôles haut ─────────────────────────────── */}
      <div className="w-full px-4 sm:px-6 flex items-center justify-between gap-3"
        style={{ background: "linear-gradient(90deg,#060d1a,#071022)", borderBottom: "1px solid rgba(56,184,232,0.18)", height: "52px" }}>
        <div className="flex items-center gap-2 min-w-0">
          <Link href="/photos"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex-shrink-0"
            style={{ background: "rgba(56,184,232,0.1)", color: "#38b8e8", border: "1px solid rgba(56,184,232,0.25)" }}>
            <ArrowLeft size={13} /> Photos 360°
          </Link>
          <span className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg flex-shrink-0"
            style={{ background: "rgba(56,184,232,0.05)", border: "1px solid rgba(56,184,232,0.12)" }}>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold" style={{ background: "rgba(56,184,232,0.2)", color: "#38b8e8" }}>{photo.resolution}</span>
            <span className="text-[11px] flex items-center gap-1" style={{ color: "rgba(56,184,232,0.6)" }}><MapPin size={8} />{photo.place}</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button onClick={() => setShowInfo(s => !s)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all"
            style={{ background: showInfo ? "rgba(56,184,232,0.2)" : "rgba(56,184,232,0.07)", color: "#38b8e8", border: `1px solid ${showInfo ? "rgba(56,184,232,0.45)" : "rgba(56,184,232,0.2)"}` }}>
            <Info size={12} /><span className="hidden sm:inline ml-1">Infos</span>
          </button>
          <button onClick={handleShare}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all hover:border-blue-400/40"
            style={{ background: "rgba(56,184,232,0.07)", color: "rgba(56,184,232,0.7)", border: "1px solid rgba(56,184,232,0.2)" }}>
            <Share2 size={12} /><span className="hidden sm:inline ml-1">{copied ? "Copié !" : "Partager"}</span>
          </button>
          <button onClick={() => setShowOrder(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all hover:border-blue-400/40"
            style={{ background: "rgba(56,184,232,0.12)", color: "#38b8e8", border: "1px solid rgba(56,184,232,0.3)" }}>
            <ShoppingCart size={12} /><span className="hidden sm:inline ml-1">Commander</span>
          </button>
        </div>
      </div>

      {/* ═══ VIEWER ══════════════════════════════════════════ */}
      <div className="relative w-full" style={{ height: "700px" }}>

        {/* PSV container ou placeholder */}
        {photo.panoramaUrl ? (
          <>
            {!psvReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none"
                style={{ background: "#080c12" }}>
                <img src={photo.thumbnail} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" style={{ filter: "blur(8px)" }} />
                <div className="relative flex flex-col items-center gap-3">
                  <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-white/50 animate-spin" />
                  <span className="text-white/40 text-sm">Chargement du panorama…</span>
                </div>
              </div>
            )}
            <div ref={containerRef} className="absolute inset-0" style={{ zIndex: 1 }} />
          </>
        ) : (
          /* Placeholder */
          <div className="absolute inset-0 flex flex-col items-center justify-center"
            style={{ background: "linear-gradient(135deg, #0d1a2e, #080c12)" }}>
            <img src={photo.thumbnail} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" style={{ filter: "blur(8px)" }} />
            <div className="relative z-10 text-center px-8 max-w-sm">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5"
                style={{ background: "rgba(56,184,232,0.08)", border: "1.5px solid rgba(56,184,232,0.2)" }}>
                <Globe2 size={34} style={{ color: "rgba(56,184,232,0.55)" }} />
              </div>
              <p className="text-white/70 font-semibold mb-2">Panorama 360° non configuré</p>
              <p className="text-white/30 text-sm leading-relaxed mb-6">
                Ajoutez l'URL d'une image équirectangulaire depuis l'administration.
              </p>
              <Link href="/admin/pages/photos"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-80"
                style={{ background: "var(--primary)" }}>
                <Settings size={13} /> Configurer dans l'admin
              </Link>
            </div>
          </div>
        )}

        {/* ── Barre contrôles PSV custom ── */}
        {psvReady && (
          <div className="absolute bottom-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-2"
            style={{ background: "transparent" }}>

            {/* Gauche : autorotate · zoom · gallery */}
            <div className="flex items-center gap-1">
              {/* Autorotate */}
              <button
                onClick={() => {
                  const ar = autorotPlugin.current;
                  if (!ar) return;
                  if (autorotating) { ar.stop(); setAutorotating(false); }
                  else { ar.start(); setAutorotating(true); }
                }}
                title={autorotating ? "Arrêter la rotation" : "Lancer la rotation"}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
                style={{ background: autorotating ? "rgba(56,184,232,0.2)" : "rgba(255,255,255,0.07)", border: `1px solid ${autorotating ? "rgba(56,184,232,0.45)" : "rgba(255,255,255,0.12)"}` }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={autorotating ? "#38b8e8" : "rgba(255,255,255,0.55)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  <polyline points="21 3 21 9 15 9"/>
                </svg>
              </button>

              {/* Zoom − */}
              <button
                onClick={() => { viewerRef.current?.zoom(zoomLevel - 10); }}
                title="Dézoomer"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-light transition-all hover:scale-105"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.65)" }}>
                −
              </button>

              {/* Zoom level indicator */}
              <span className="w-10 text-center text-[11px] font-mono tabular-nums"
                style={{ color: "rgba(56,184,232,0.7)" }}>
                {zoomLevel}%
              </span>

              {/* Zoom + */}
              <button
                onClick={() => { viewerRef.current?.zoom(zoomLevel + 10); }}
                title="Zoomer"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-light transition-all hover:scale-105"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.65)" }}>
                +
              </button>

              <div className="w-px h-5 mx-1" style={{ background: "rgba(255,255,255,0.1)" }} />

              {/* Gallery */}
              <button
                onClick={() => setShowGallery(g => !g)}
                title="Galerie"
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
                style={{ background: showGallery ? "rgba(56,184,232,0.2)" : "rgba(255,255,255,0.07)", border: `1px solid ${showGallery ? "rgba(56,184,232,0.45)" : "rgba(255,255,255,0.12)"}` }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={showGallery ? "#38b8e8" : "rgba(255,255,255,0.6)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                  <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                </svg>
              </button>

              {/* Son — visible seulement si track configuré */}
              {resolvedTrackUrl && (
                <button
                  onClick={() => {
                    const a = audioRef.current; if (!a) return;
                    if (playing) { a.pause(); } else { a.play().catch(() => {}); }
                  }}
                  title={playing ? "Couper le son" : "Activer le son"}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 relative"
                  style={{ background: playing ? "rgba(168,85,247,0.2)" : "rgba(255,255,255,0.07)", border: `1px solid ${playing ? "rgba(168,85,247,0.45)" : "rgba(255,255,255,0.12)"}` }}>
                  {playing
                    ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
                    : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
                  }
                  {playing && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />}
                </button>
              )}
            </div>

            {/* Droite : fullscreen */}
            <button
              onClick={() => { viewerRef.current?.toggleFullscreen(); }}
              title="Plein écran"
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
              style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/>
                <line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
              </svg>
            </button>
          </div>
        )}

        {/* ── Panneau Info (flottant dans le viewer) ── */}
        {showInfo && (
          <div className="absolute top-4 right-4 z-30 w-72 rounded-2xl overflow-hidden"
            style={{ background: "rgba(8,12,18,0.95)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              <span className="text-white font-semibold text-sm">{photo.title}</span>
              <button onClick={() => setShowInfo(false)} className="text-white/40 hover:text-white transition-colors"><X size={14} /></button>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-white/50 text-xs leading-relaxed">{photo.description}</p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div style={{ color: "rgba(255,255,255,0.3)" }}>Résolution <span className="text-white/65 ml-1">{photo.resolution}</span></div>
                <div style={{ color: "rgba(255,255,255,0.3)" }}>Format <span className="text-white/65 ml-1">360° VR</span></div>
                {photo.markers && photo.markers.length > 0 && (
                  <div className="col-span-2" style={{ color: "rgba(255,255,255,0.3)" }}>
                    Markers <span className="text-white/65 ml-1">{photo.markers.length} point{photo.markers.length > 1 ? "s" : ""}</span>
                  </div>
                )}
              </div>
              {photo.tags && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {photo.tags.map(t => (
                    <span key={t} className="px-2 py-0.5 rounded-full text-[10px]"
                      style={{ background: "rgba(26,107,58,0.15)", color: "#48d278", border: "1px solid rgba(26,107,58,0.2)" }}>{t}</span>
                  ))}
                </div>
              )}
              {photo.coords && (
                <a href={`https://maps.google.com?q=${photo.coords.lat},${photo.coords.lng}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 w-full py-2 rounded-xl text-xs font-medium justify-center text-white transition-opacity hover:opacity-80"
                  style={{ background: "var(--primary)" }}>
                  <Globe2 size={11} /> Voir sur la carte
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Galerie strip ──────────────────────────────────────── */}
      {showGallery && (
        <div className="w-full overflow-x-auto flex items-center gap-2 px-4 py-3 scrollbar-thin"
          style={{ background: "linear-gradient(90deg,#060d1a,#071022)", borderBottom: "1px solid rgba(56,184,232,0.15)" }}>
          {photos.filter(p => p.panoramaUrl).length === 0 ? (
            <p className="text-white/30 text-xs px-2">Aucun panorama configuré.</p>
          ) : photos.filter(p => p.panoramaUrl).map(p => (
            <Link
              key={p.id}
              href={`/photos/${p.id}`}
              onClick={() => setShowGallery(false)}
              className="flex-shrink-0 relative rounded-xl overflow-hidden transition-all hover:scale-105"
              style={{
                width: "100px", height: "64px",
                outline: p.id === id ? "2px solid #38b8e8" : "2px solid transparent",
                outlineOffset: "2px",
                opacity: p.id === id ? 1 : 0.7,
              }}>
              <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <p className="absolute bottom-1 left-1 right-1 text-white text-[9px] font-medium leading-tight line-clamp-2 truncate px-1">
                {p.title}
              </p>
              {p.id === id && (
                <div className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ background: "#38b8e8" }} />
              )}
            </Link>
          ))}
        </div>
      )}

      {/* ── Barre titre + navigation ─────────────────────────── */}
      <div className="w-full px-4 sm:px-6 flex items-center justify-between gap-4"
        style={{ background: "linear-gradient(90deg,#060d1a,#071022)", borderBottom: "1px solid rgba(56,184,232,0.18)", minHeight: "64px", paddingTop: "14px", paddingBottom: "14px" }}>
        <div className="min-w-0 flex items-center gap-3">
          <div className="min-w-0">
            <h1 className="font-bold text-base sm:text-lg truncate" style={{ color: "#e8f6ff", fontFamily: "var(--font-outfit)" }}>{photo.title}</h1>
            <div className="flex items-center gap-2 flex-wrap mt-0.5">
              <span className="text-[11px] flex items-center gap-1" style={{ color: "rgba(56,184,232,0.6)" }}><MapPin size={9} />{photo.place}</span>
              {photo.tags?.slice(0, 3).map(t => (
                <span key={t} className="px-2 py-0.5 rounded-full text-[10px]"
                  style={{ color: "rgba(56,184,232,0.5)", border: "1px solid rgba(56,184,232,0.18)" }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button onClick={() => setLiked(l => !l)}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
            style={{ background: liked ? "rgba(239,68,68,0.12)" : "rgba(56,184,232,0.07)", border: `1px solid ${liked ? "rgba(239,68,68,0.3)" : "rgba(56,184,232,0.2)"}` }}>
            <Heart size={13} className={liked ? "fill-red-400 text-red-400" : ""} style={{ color: liked ? undefined : "rgba(56,184,232,0.6)" }} />
          </button>
          {prevPhoto && (
            <Link href={`/photos/${prevPhoto.id}`}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 text-lg"
              style={{ background: "rgba(56,184,232,0.07)", border: "1px solid rgba(56,184,232,0.2)", color: "rgba(56,184,232,0.7)" }}>
              ‹
            </Link>
          )}
          {nextPhoto && (
            <Link href={`/photos/${nextPhoto.id}`}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 text-lg"
              style={{ background: "rgba(56,184,232,0.07)", border: "1px solid rgba(56,184,232,0.2)", color: "rgba(56,184,232,0.7)" }}>
              ›
            </Link>
          )}
        </div>
      </div>

      {/* Audio player (invisible) — src résolu depuis IDB si nécessaire */}
      {resolvedTrackUrl && (
        <audio ref={audioRef} src={resolvedTrackUrl} loop preload="auto"
          onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
      )}

      {/* ═══ SECTION INFO ═══════════════════════════════════════ */}
      <section style={{ background: "var(--bg)" }} className="py-12">
        <div className="max-w-6xl mx-auto px-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              <div className="rounded-2xl p-6" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                <h2 className="font-bold text-lg mb-3" style={{ color: "var(--text)", fontFamily: "var(--font-outfit)" }}>À propos</h2>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{photo.description || "Aucune description."}</p>
                {photo.tags && photo.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {photo.tags.map(t => (
                      <span key={t} className="px-3 py-1 rounded-full text-xs font-medium"
                        style={{ background: "rgba(26,107,58,0.08)", color: "#1a6b3a", border: "1px solid rgba(26,107,58,0.18)" }}>{t}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Résolution", value: photo.resolution },
                  { label: "Type",       value: "360° VR" },
                  { label: "Markers",    value: `${photo.markers?.length ?? 0}` },
                  { label: "Format",     value: "Équirect." },
                ].map(({ label, value }) => (
                  <div key={label} className="rounded-xl p-4 text-center"
                    style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                    <p className="text-[10px] mb-1" style={{ color: "var(--text-3)" }}>{label}</p>
                    <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              {photo.coords && (
                <div className="rounded-2xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2" style={{ color: "var(--text)" }}>
                    <MapPin size={14} style={{ color: "var(--primary)" }} /> Localisation
                  </h3>
                  <p className="text-sm font-medium mb-1" style={{ color: "var(--text)" }}>{photo.place}</p>
                  <p className="text-xs mb-4" style={{ color: "var(--text-3)" }}>{photo.coords.lat.toFixed(4)}°N, {photo.coords.lng.toFixed(4)}°</p>
                  <a href={`https://maps.google.com?q=${photo.coords.lat},${photo.coords.lng}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-semibold text-white hover:opacity-85 transition-opacity"
                    style={{ background: "var(--primary)" }}>
                    <Globe2 size={12} /> Voir sur la carte
                  </a>
                </div>
              )}
              <div className="rounded-2xl p-5 space-y-2.5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                <h3 className="font-semibold text-sm mb-3" style={{ color: "var(--text)" }}>Actions</h3>
                <button onClick={() => setLiked(l => !l)}
                  className="flex items-center gap-2.5 w-full py-2.5 px-4 rounded-xl text-sm hover:opacity-85 transition-all"
                  style={{ background: liked ? "rgba(239,68,68,0.08)" : "var(--bg)", border: `1px solid ${liked ? "rgba(239,68,68,0.25)" : "var(--border)"}`, color: liked ? "#ef4444" : "var(--text-2)" }}>
                  <Heart size={14} className={liked ? "fill-current" : ""} />
                  {liked ? "Retiré des favoris" : "Ajouter aux favoris"}
                </button>
                <button onClick={handleShare}
                  className="flex items-center gap-2.5 w-full py-2.5 px-4 rounded-xl text-sm hover:opacity-85 transition-all"
                  style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-2)" }}>
                  <Share2 size={14} /> {copied ? "URL copiée !" : "Partager"}
                </button>
                <button onClick={() => setShowOrder(true)}
                  className="flex items-center gap-2.5 w-full py-2.5 px-4 rounded-xl text-sm hover:opacity-85 transition-all"
                  style={{ background: "var(--primary)", color: "white" }}>
                  <ShoppingCart size={14} /> Commander
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ ARTICLE ════════════════════════════════════════════ */}
      {photo.article && (photo.article.title || photo.article.paragraphs?.length > 0 || photo.article.images?.length > 0) && (
        <section style={{ background: "var(--bg)" }} className="py-12">
          <div className="max-w-6xl mx-auto px-5">
            <div className="lg:col-span-2 space-y-6 max-w-3xl">
              <div className="rounded-2xl p-6 sm:p-8 space-y-5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                {photo.article.title && (
                  <h2 className="font-bold text-xl" style={{ color: "var(--text)", fontFamily: "var(--font-outfit)" }}>
                    {photo.article.title}
                  </h2>
                )}
                {(photo.article.paragraphs ?? []).map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{p}</p>
                ))}
                {(photo.article.images ?? []).length > 0 && (
                  <div className={`grid gap-4 mt-2 ${photo.article.images.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
                    {photo.article.images.map((img, i) => (
                      <figure key={i} className="m-0">
                        <div className="rounded-xl overflow-hidden" style={{ background: "var(--bg)" }}>
                          <img src={img.url} alt={img.caption ?? ""} className="w-full object-cover" style={{ maxHeight: "340px" }} />
                        </div>
                        {img.caption && (
                          <figcaption className="text-xs text-center mt-2" style={{ color: "var(--text-3)" }}>{img.caption}</figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═══ COMMENTAIRES & ÉVALUATIONS ════════════════════════ */}
      <section style={{ background: "var(--bg)" }} className="pb-12">
        <div className="max-w-6xl mx-auto px-5">
          <div className="max-w-3xl">
            <div className="rounded-2xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
              <div className="px-6 py-5" style={{ borderBottom: "1px solid var(--border-l)" }}>
                <h2 className="text-lg font-bold" style={{ color: "var(--text)", fontFamily: "var(--font-outfit)" }}>
                  Commentaires & Évaluations
                  <span className="text-sm font-normal ml-2" style={{ color: "var(--text-3)" }}>({comments.length})</span>
                </h2>
              </div>

              {/* Liste des commentaires */}
              {comments.length > 0 && (
                <div className="divide-y" style={{ borderColor: "var(--border-l)" }}>
                  {comments.map(c => (
                    <div key={c.id} className="px-6 py-5 flex gap-4">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm font-bold"
                        style={{ background: "var(--primary)" }}>{c.avatar}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>{c.name}</span>
                          <span className="text-xs" style={{ color: "var(--text-4)" }}>{c.date}</span>
                        </div>
                        <div className="flex mb-2">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} size={12} className={`fill-current ${c.rating >= s ? "text-yellow-400" : "text-gray-200"}`} />
                          ))}
                        </div>
                        <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{c.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {comments.length === 0 && (
                <div className="py-8 text-center px-6">
                  <User size={32} className="mx-auto mb-3" style={{ color: "var(--text-4)" }} />
                  <p className="text-sm" style={{ color: "var(--text-3)" }}>Soyez le premier à laisser un avis !</p>
                </div>
              )}

              {/* Formulaire */}
              <div className="px-6 py-6" style={{ borderTop: "1px solid var(--border-l)", background: "var(--bg)" }}>
                <h3 className="text-sm font-bold mb-4" style={{ color: "var(--text)" }}>Laisser un avis</h3>
                {commentSent ? (
                  <div className="flex items-center gap-2 py-3 px-4 rounded-xl text-sm font-medium"
                    style={{ background: "rgba(26,107,58,0.08)", color: "#1a6b3a" }}>
                    <CheckCircle2 size={16} /> Merci pour votre commentaire ! Il sera visible après modération.
                  </div>
                ) : (
                  <form onSubmit={submitComment} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Nom</label>
                        <input value={commentForm.name} onChange={e => setCommentForm(f => ({ ...f, name: e.target.value }))}
                          placeholder="Votre nom"
                          className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }} />
                      </div>
                      <div>
                        <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Email</label>
                        <input type="email" value={commentForm.email} onChange={e => setCommentForm(f => ({ ...f, email: e.target.value }))}
                          placeholder="votre@email.com"
                          className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }} />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Note</label>
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(s => (
                          <button key={s} type="button"
                            onMouseEnter={() => setHoverStar(s)} onMouseLeave={() => setHoverStar(0)}
                            onClick={() => setCommentForm(f => ({ ...f, rating: s }))}>
                            <Star size={22} className={`fill-current transition-colors ${(hoverStar || commentForm.rating) >= s ? "text-yellow-400" : "text-gray-300"}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Commentaire *</label>
                      <textarea value={commentForm.text} onChange={e => setCommentForm(f => ({ ...f, text: e.target.value }))}
                        required placeholder="Partagez votre expérience..." rows={3}
                        className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
                        style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }} />
                    </div>
                    <button type="submit"
                      className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all hover:opacity-85"
                      style={{ background: "var(--primary)" }}>
                      <Send size={13} /> Publier
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ PHOTOS SUGGÉRÉES ════════════════════════════════════ */}
      {suggested.length > 0 && (
        <section style={{ background: "var(--surface)", borderTop: "1px solid var(--border-l)" }} className="py-12">
          <div className="max-w-6xl mx-auto px-5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-xl" style={{ color: "var(--text)", fontFamily: "var(--font-outfit)" }}>Autres panoramas</h2>
              <Link href="/photos" className="text-sm flex items-center gap-1 hover:opacity-60 transition-opacity" style={{ color: "var(--text-3)" }}>
                Voir tout <ChevronRight size={13} />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {suggested.map(p => (
                <Link key={p.id} href={`/photos/${p.id}`}
                  className="group relative rounded-xl overflow-hidden block" style={{ aspectRatio: "1/1" }}>
                  <img src={p.thumbnail} alt={p.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold text-white" style={{ background: "#1a6b3a" }}>{p.resolution}</div>
                  {p.panoramaUrl && (
                    <div className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ background: "rgba(56,184,232,0.22)", border: "1px solid rgba(56,184,232,0.4)" }}>
                      <Globe2 size={11} style={{ color: "#38b8e8" }} />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p className="text-white text-xs font-semibold line-clamp-1">{p.title}</p>
                    <p className="text-white/50 text-[10px] flex items-center gap-1 mt-0.5"><MapPin size={8} />{p.place}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══ MODAL COMMANDER ════════════════════════════════════ */}
      {showOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)" }}
          onClick={e => { if (e.target === e.currentTarget) { setShowOrder(false); setOrderSent(false); } }}>
          <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl overflow-hidden"
            style={{ background: "var(--surface)", border: "1px solid var(--border)", maxHeight: "92vh", display: "flex", flexDirection: "column" }}>

            {/* Header */}
            <div className="px-6 py-5 flex-shrink-0"
              style={{ background: "linear-gradient(135deg, var(--primary) 0%, #0d2560 100%)" }}>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-white text-lg font-bold" style={{ fontFamily: "var(--font-outfit)" }}>
                    Commander cette image
                  </h2>
                  <p className="text-white/60 text-sm mt-0.5">
                    Obtenez le fichier haute résolution sans watermark
                  </p>
                </div>
                <button onClick={() => { setShowOrder(false); setOrderSent(false); }}
                  className="text-white/50 hover:text-white transition-colors mt-0.5">
                  <X size={18} />
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold text-white"
                  style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)" }}>
                  {photo.resolution}
                </span>
                <span className="text-white/60 text-xs">{photo.title}</span>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {orderSent ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                    style={{ background: "rgba(26,107,58,0.1)", border: "2px solid rgba(26,107,58,0.25)" }}>
                    <CheckCircle2 size={30} style={{ color: "#1a6b3a" }} />
                  </div>
                  <p className="font-bold text-base mb-1" style={{ color: "var(--text)" }}>Demande envoyée !</p>
                  <p className="text-sm" style={{ color: "var(--text-3)" }}>Notre équipe vous contactera sous 24h avec un devis personnalisé.</p>
                  <button onClick={() => { setShowOrder(false); setOrderSent(false); }}
                    className="mt-6 px-6 py-2.5 rounded-full text-sm font-semibold text-white"
                    style={{ background: "var(--primary)" }}>
                    Fermer
                  </button>
                </div>
              ) : (
                <form onSubmit={submitOrder} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Nom complet *</label>
                      <input required value={orderForm.name} onChange={e => setOrderForm(f => ({ ...f, name: e.target.value }))}
                        placeholder="Votre nom"
                        className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                        style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }} />
                    </div>
                    <div>
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Email *</label>
                      <input required type="email" value={orderForm.email} onChange={e => setOrderForm(f => ({ ...f, email: e.target.value }))}
                        placeholder="votre@email.com"
                        className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                        style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }} />
                    </div>
                    <div>
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Téléphone</label>
                      <input type="tel" value={orderForm.phone} onChange={e => setOrderForm(f => ({ ...f, phone: e.target.value }))}
                        placeholder="+212 6XX XXX XXX"
                        className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                        style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }} />
                    </div>
                    <div>
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Format souhaité</label>
                      <select value={orderForm.format} onChange={e => setOrderForm(f => ({ ...f, format: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                        style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }}>
                        <option>Haute résolution</option>
                        <option>360° Équirectangulaire</option>
                        <option>Impression grand format</option>
                        <option>Web optimisé</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Usage</label>
                      <select value={orderForm.usage} onChange={e => setOrderForm(f => ({ ...f, usage: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                        style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }}>
                        <option>Personnel</option>
                        <option>Commercial</option>
                        <option>Impression / Décoration</option>
                        <option>Événement</option>
                        <option>Éducation</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Message / besoins spécifiques</label>
                    <textarea value={orderForm.message} onChange={e => setOrderForm(f => ({ ...f, message: e.target.value }))}
                      placeholder="Décrivez votre projet ou vos besoins particuliers..." rows={3}
                      className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                      style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }} />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <p className="text-xs" style={{ color: "var(--text-3)" }}>Réponse sous 24h · Devis gratuit</p>
                    <button type="submit"
                      className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white transition-all hover:opacity-85"
                      style={{ background: "linear-gradient(135deg, var(--primary), #0d2560)" }}>
                      <ShoppingCart size={15} /> Envoyer la demande
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PSV custom marker styles */}
      <style>{`
        .psv-info-marker, .psv-link-marker {
          width:32px;height:32px;border-radius:50%;
          background:rgba(26,58,122,0.85);color:white;
          display:flex;align-items:center;justify-content:center;
          font-size:14px;font-weight:bold;cursor:pointer;
          border:2px solid rgba(56,184,232,0.6);backdrop-filter:blur(6px);
          transition:transform 0.2s;
        }
        .psv-info-marker:hover, .psv-link-marker:hover { transform:scale(1.2); }
        .psv-link-marker { background:rgba(168,85,247,0.8); border-color:rgba(168,85,247,0.6); }

        .psv-arrow-marker {
          color:rgba(56,184,232,0.9);font-size:22px;cursor:pointer;
          text-shadow:0 0 12px rgba(56,184,232,0.8);
          animation:pulse-arrow 1.8s ease-in-out infinite;
        }
        .psv-pin-marker {
          font-size:26px;cursor:pointer;
          filter: drop-shadow(0 0 6px var(--pin-color,#38b8e8));
          transition:transform 0.2s;
        }
        .psv-pin-marker:hover { transform:scale(1.25) translateY(-3px); }

        .psv-text-marker {
          background:rgba(0,0,0,0.72);color:rgba(255,255,255,0.9);
          padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;
          white-space:nowrap;cursor:pointer;backdrop-filter:blur(8px);
          border:1px solid rgba(255,255,255,0.18);
          transition:transform 0.2s,background 0.2s;
        }
        .psv-text-marker:hover { background:rgba(56,184,232,0.25);transform:scale(1.05); }

        .psv-hotspot-marker {
          width:36px;height:36px;border-radius:50%;cursor:pointer;
          display:flex;align-items:center;justify-content:center;
          animation:hotspot-pulse 2.2s ease-out infinite;
        }
        .psv-hotspot-marker span {
          width:14px;height:14px;border-radius:50%;
          background:rgba(56,232,184,0.9);
          box-shadow:0 0 0 0 rgba(56,232,184,0.7);
        }
        @keyframes hotspot-pulse {
          0%   { box-shadow:0 0 0 0 rgba(56,232,184,0.45); }
          70%  { box-shadow:0 0 0 14px rgba(56,232,184,0); }
          100% { box-shadow:0 0 0 0 rgba(56,232,184,0); }
        }

        .psv-waypoint-marker {
          width:30px;height:30px;border-radius:50%;cursor:pointer;
          background:rgba(255,160,40,0.85);color:#000;
          display:flex;align-items:center;justify-content:center;
          font-size:12px;font-weight:800;
          border:2px solid rgba(255,255,255,0.6);
          box-shadow:0 2px 10px rgba(255,160,40,0.5);
          transition:transform 0.2s;
        }
        .psv-waypoint-marker:hover { transform:scale(1.2); }

        @keyframes pulse-arrow {
          0%,100% { opacity:1; transform:scale(1); }
          50%      { opacity:.6; transform:scale(1.15); }
        }
      `}</style>
    </main>
  );
}
