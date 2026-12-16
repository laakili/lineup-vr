"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut, Info, X } from "lucide-react";

interface Hotspot {
  x: number; y: number; label: string; type: "info" | "link";
}

interface Props {
  panoramaUrl: string;
  fallbackUrl?: string;
  title?: string;
  hotspots?: Hotspot[];
  autoRotate?: boolean;
  height?: string;
}

export default function PanoramaViewer({
  panoramaUrl, fallbackUrl, title, hotspots = [], autoRotate = true, height = "100%",
}: Props) {
  const containerRef   = useRef<HTMLDivElement>(null);
  const viewerRef      = useRef<any>(null);
  const [loading, setLoading]       = useState(true);
  const [ready, setReady]           = useState(false);
  const [failed, setFailed]         = useState(false);
  const [rotating, setRotating]     = useState(autoRotate);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeHs, setActiveHs]     = useState<number | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let viewer: any = null;

    const init = async () => {
      try {
        const { Viewer } = await import("@photo-sphere-viewer/core");
        await import("@photo-sphere-viewer/core/index.css");

        viewer = new Viewer({
          container: containerRef.current!,
          panorama: panoramaUrl,
          navbar: false,
          loadingTxt: "",
          loadingImg: "",
          mousewheel: true,
          touchmoveTwoFingers: false,
        });

        viewerRef.current = viewer;

        viewer.addEventListener("ready", () => {
          setReady(true);
          setLoading(false);
          if (autoRotate) viewer.startAutorotate?.();
        });
      } catch {
        setFailed(true);
        setLoading(false);
      }
    };

    init();
    return () => { try { viewer?.destroy(); } catch {} viewerRef.current = null; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panoramaUrl]);

  const toggleRotate = useCallback(() => {
    const v = viewerRef.current;
    if (!v) return;
    if (rotating) v.stopAutorotate?.(); else v.startAutorotate?.();
    setRotating(p => !p);
  }, [rotating]);

  const zoomIn  = useCallback(() => viewerRef.current?.zoom(viewerRef.current.getZoomLevel() + 10), []);
  const zoomOut = useCallback(() => viewerRef.current?.zoom(viewerRef.current.getZoomLevel() - 10), []);

  const toggleFS = useCallback(async () => {
    const el = containerRef.current?.parentElement?.parentElement;
    if (!document.fullscreenElement) { await el?.requestFullscreen?.(); setFullscreen(true); }
    else { await document.exitFullscreen?.(); setFullscreen(false); }
  }, []);

  useEffect(() => {
    const h = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  if (failed) {
    return (
      <div className="relative w-full overflow-hidden rounded-xl" style={{ height, background: "#111" }}>
        {(fallbackUrl || panoramaUrl) && (
          <img src={fallbackUrl || panoramaUrl} alt={title} className="w-full h-full object-cover opacity-60" />
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <p className="text-white/50 text-sm">Viewer 360° non disponible</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden rounded-xl group" style={{ height, background: "#000" }}>
      {/* PSV mount */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      {/* Loading */}
      {loading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/90">
          {(fallbackUrl || panoramaUrl) && (
            <img src={fallbackUrl || panoramaUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" />
          )}
          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full border-2 border-white/10 border-t-white animate-spin" />
            <p className="text-white/50 text-sm">Chargement panorama…</p>
          </div>
        </div>
      )}

      {/* 360 badge */}
      {ready && (
        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white bg-black/50 backdrop-blur-md border border-white/10">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          360° LIVE
        </div>
      )}

      {/* Drag hint */}
      {ready && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
          style={{ animation: "fadeOut 3s forwards 2.5s" }}>
          <div className="text-white/40 text-xs bg-black/30 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-white/8 flex items-center gap-2">
            <span>↔</span> Glissez pour explorer
          </div>
        </div>
      )}

      {/* Hotspots */}
      {ready && hotspots.map((hs, i) => (
        <div key={i} className="absolute z-20"
          style={{ left: `${hs.x}%`, top: `${hs.y}%`, transform: "translate(-50%,-50%)" }}>
          <button
            onClick={() => setActiveHs(activeHs === i ? null : i)}
            className="relative w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white hover:scale-110 transition-transform"
          >
            <Info size={13} />
            <span className="absolute inset-0 rounded-full border border-white/30 animate-ping opacity-50" />
          </button>
          {activeHs === i && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30">
              <div className="relative bg-white text-gray-900 text-xs font-medium px-3 py-2 rounded-lg shadow-xl whitespace-nowrap">
                {hs.label}
                <button onClick={() => setActiveHs(null)}
                  className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-black text-white rounded-full flex items-center justify-center">
                  <X size={8} />
                </button>
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45 -mt-1" />
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Controls toolbar */}
      {ready && (
        <div className="absolute bottom-0 left-0 right-0 z-10 px-4 py-3 bg-gradient-to-t from-black/70 to-transparent flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button onClick={toggleRotate}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
              rotating ? "bg-white/20 border-white/30 text-white" : "bg-white/5 border-white/15 text-white/60 hover:bg-white/10"
            }`}>
            <RotateCcw size={11} className={rotating ? "animate-spin" : ""} /> Auto
          </button>
          <div className="flex items-center gap-2">
            <button onClick={zoomOut}  className="w-8 h-8 rounded-full bg-white/10 border border-white/15 text-white/70 hover:bg-white/20 flex items-center justify-center transition-colors"><ZoomOut size={13} /></button>
            <button onClick={zoomIn}   className="w-8 h-8 rounded-full bg-white/10 border border-white/15 text-white/70 hover:bg-white/20 flex items-center justify-center transition-colors"><ZoomIn  size={13} /></button>
            <button onClick={toggleFS} className="w-8 h-8 rounded-full bg-white/10 border border-white/15 text-white/70 hover:bg-white/20 flex items-center justify-center transition-colors">
              {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeOut { to { opacity: 0; } }
        .psv-container { width:100%!important; height:100%!important; }
        .psv-loader { display:none!important; }
      `}</style>
    </div>
  );
}
