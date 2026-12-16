"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, RotateCcw, Maximize, Minimize } from "lucide-react";

/* ── Types minimaux de l'API IFrame YouTube ── */
interface SphericalProps { yaw?: number; pitch?: number; roll?: number; fov?: number }
interface YTPlayer {
  getSphericalProperties(): SphericalProps;
  setSphericalProperties(p: SphericalProps): void;
  getPlayerState(): number;
  playVideo(): void;
  pauseVideo(): void;
  destroy(): void;
}
interface YTNamespace {
  Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer;
  PlayerState: { PLAYING: number };
}
declare global {
  interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void }
}

let apiPromise: Promise<YTNamespace> | null = null;
function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise(resolve => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT!); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    document.head.appendChild(s);
  });
  return apiPromise;
}

// Zones du lecteur YouTube laissées cliquables au-dessus et au-dessous de la couche de glisser
const TOP_BAR    = 56;    // titre, volume, sous-titres, réglages
const BOTTOM_BAR = 96;    // barre de progression, partage, « More videos »
const STEP = 20;          // degrés par clic sur les flèches
const IDLE_MS = 2500;     // délai avant de cacher le bouton plein écran quand la souris ne bouge plus

function canFullscreen(): boolean {
  if (typeof document === "undefined") return false;
  const d = document as Document & { webkitFullscreenEnabled?: boolean };
  return !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
}

function fullscreenElement(): Element | null {
  const d = document as Document & { webkitFullscreenElement?: Element | null };
  return d.fullscreenElement ?? d.webkitFullscreenElement ?? null;
}

interface Props {
  videoId: string;
  title: string;
  is360?: boolean;
  autoplay?: boolean;
}

/**
 * Lecteur YouTube intégré. Pour les vidéos 360°, YouTube ne permet pas de faire
 * glisser la vue dans un lecteur intégré : on ajoute donc une couche qui pilote
 * l'angle de vue via l'API IFrame (setSphericalProperties), plus un pavé de navigation.
 */
export default function YouTube360Player({ videoId, title, is360 = false, autoplay = true }: Props) {
  const rootRef   = useRef<HTMLDivElement>(null);
  const hostRef   = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const drag      = useRef<{ x: number; y: number; yaw: number; pitch: number; moved: boolean } | null>(null);
  const frame     = useRef<number | null>(null);
  const [spherical, setSpherical] = useState(false);
  const [hint, setHint]           = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [fsVisible, setFsVisible]   = useState(true);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Affiche le bouton plein écran, puis le cache après un moment sans mouvement */
  const poke = () => {
    setFsVisible(true);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setFsVisible(false), IDLE_MS);
  };
  useEffect(() => () => { if (idleTimer.current) clearTimeout(idleTimer.current); }, []);

  useEffect(() => {
    let cancelled = false;
    let poll: ReturnType<typeof setInterval> | undefined;
    loadYouTubeApi().then(YT => {
      if (cancelled || !hostRef.current) return;
      const target = document.createElement("div");
      hostRef.current.appendChild(target);
      playerRef.current = new YT.Player(target, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        // Pour une vidéo 360°, le plein écran de YouTube perdrait le glisser : on le
        // remplace par le nôtre, sauf si le navigateur ne sait pas le faire (iPhone).
        playerVars: { autoplay: autoplay ? 1 : 0, rel: 0, modestbranding: 1, playsinline: 1, color: "white",
          fs: is360 && canFullscreen() ? 0 : 1 },
        events: {
          onReady: (e: { target: YTPlayer }) => {
            const iframe = hostRef.current?.querySelector("iframe");
            if (iframe) {
              iframe.title = title;
              iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; xr-spatial-tracking; fullscreen");
              iframe.setAttribute("allowfullscreen", "");
              iframe.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border:0";
            }
            if (!is360) return;
            // Le mode sphérique n'est disponible qu'une fois la lecture démarrée
            poll = setInterval(() => {
              const p = e.target.getSphericalProperties?.();
              if (p && typeof p.yaw === "number") { setSpherical(true); clearInterval(poll); }
            }, 500);
          },
        },
      });
    });
    return () => {
      cancelled = true;
      if (poll) clearInterval(poll);
      playerRef.current?.destroy();
      playerRef.current = null;
      if (hostRef.current) hostRef.current.innerHTML = "";
    };
  }, [videoId, title, is360, autoplay]);

  useEffect(() => {
    const onChange = () => { setFullscreen(fullscreenElement() === rootRef.current); poke(); };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  const toggleFullscreen = () => {
    const el = rootRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    if (!el) return;
    const doc = document as Document & { webkitExitFullscreen?: () => void };
    if (fullscreenElement()) {
      if (doc.exitFullscreen) doc.exitFullscreen(); else doc.webkitExitFullscreen?.();
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else {
      el.webkitRequestFullscreen?.();
    }
  };

  useEffect(() => {
    if (!spherical) return;
    poke();
    const t = setTimeout(() => setHint(false), 5000);
    return () => clearTimeout(t);
  }, [spherical]);

  const current = (): Required<Pick<SphericalProps, "yaw" | "pitch" | "fov">> => {
    const p = playerRef.current?.getSphericalProperties() ?? {};
    return { yaw: p.yaw ?? 0, pitch: p.pitch ?? 0, fov: p.fov ?? 100 };
  };

  const look = (yaw: number, pitch: number) => {
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      playerRef.current?.setSphericalProperties({
        yaw: ((yaw % 360) + 360) % 360,
        pitch: Math.max(-90, Math.min(90, pitch)),
      });
    });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    poke();
    const { yaw, pitch } = current();
    drag.current = { x: e.clientX, y: e.clientY, yaw, pitch, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    poke();
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    setHint(false);
    const { fov } = current();
    const rect = e.currentTarget.getBoundingClientRect();
    const degPerPx = fov / rect.width;
    // Comme sur YouTube : on « attrape » la scène et on la déplace
    // (dans l'API, un yaw croissant tourne la vue vers la gauche)
    look(d.yaw + dx * degPerPx, d.pitch + dy * degPerPx);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
    if (d && !d.moved) {
      // Simple clic : lecture / pause, comme sur le lecteur d'origine
      const p = playerRef.current;
      if (!p) return;
      if (p.getPlayerState() === 1) p.pauseVideo(); else p.playVideo();
    }
  };

  const nudge = (dyaw: number, dpitch: number) => {
    const { yaw, pitch } = current();
    setHint(false);
    look(yaw + dyaw, pitch + dpitch);
  };

  const padBtn = "w-7 h-7 flex items-center justify-center rounded-full text-white hover:bg-white/25 transition-colors";

  return (
    <div ref={rootRef} className="absolute inset-0" style={{ background: "#000" }}>
      <div ref={hostRef} className="absolute inset-0" />

      {spherical && (
        <>
          {/* Couche de glisser : laisse libre la barre de contrôle YouTube en bas */}
          <div
            className="absolute inset-x-0 cursor-grab active:cursor-grabbing touch-none select-none"
            style={{ top: TOP_BAR, bottom: BOTTOM_BAR }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => { drag.current = null; }}
          />

          {/* Pavé de navigation 360°, comme sur youtube.com */}
          <div className="absolute left-3 grid grid-cols-3 grid-rows-3 w-[92px] h-[92px] rounded-full place-items-center"
            style={{ top: TOP_BAR + 8, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
            aria-label="Navigation 360°">
            <span />
            <button type="button" className={padBtn} aria-label="Regarder en haut" onClick={() => nudge(0, STEP)}><ChevronUp size={16} /></button>
            <span />
            <button type="button" className={padBtn} aria-label="Regarder à gauche" onClick={() => nudge(STEP, 0)}><ChevronLeft size={16} /></button>
            <button type="button" className={padBtn} aria-label="Recentrer la vue" onClick={() => { setHint(false); look(0, 0); }}><RotateCcw size={13} /></button>
            <button type="button" className={padBtn} aria-label="Regarder à droite" onClick={() => nudge(-STEP, 0)}><ChevronRight size={16} /></button>
            <span />
            <button type="button" className={padBtn} aria-label="Regarder en bas" onClick={() => nudge(0, -STEP)}><ChevronDown size={16} /></button>
            <span />
          </div>

          {canFullscreen() && (
            <button type="button" onClick={toggleFullscreen}
              onMouseMove={poke} onFocus={poke}
              className={`absolute right-3 w-8 h-8 flex items-center justify-center rounded-full text-white hover:bg-white/25 transition-opacity duration-300 ${fsVisible ? "opacity-100" : "opacity-0"}`}
              style={{ bottom: BOTTOM_BAR + 8, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
              aria-label={fullscreen ? "Quitter le plein écran" : "Plein écran"}
              title={fullscreen ? "Quitter le plein écran" : "Plein écran"}>
              {fullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
            </button>
          )}

          {hint && (
            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-xs font-semibold text-white"
              style={{ bottom: BOTTOM_BAR + 16, background: "rgba(0,0,0,0.55)" }}>
              🌐 Faites glisser pour explorer à 360°
            </div>
          )}
        </>
      )}
    </div>
  );
}
