"use client";
import { useEffect, useRef } from "react";

// Base PSV speed = degToRad(moveSpeed * 50) = degToRad(50) ≈ 0.873 rad/s
// Target: 4.8°/s → speedMult = 4.8 / 50 = 0.096
const SPIN_SPEED = 0.096;

interface Props {
  panoramaUrl: string;
  onReady?: () => void;
}

export default function Hero360Viewer({ panoramaUrl, onReady }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef    = useRef<any>(null);
  const isReady      = useRef(false);
  const pendingUrl   = useRef<string | null>(null);

  const TRANSITION = { speed: 1800, rotation: false, effect: "fade" } as const;

  // Use PSV's native dynamics.position.roll() — same as keyboard navigation.
  // It feeds directly into PSV's render loop so needsUpdate() is called automatically.
  const startSpin = (viewer: any) => {
    viewer.dynamics.position.roll({ yaw: false }, SPIN_SPEED);
  };

  useEffect(() => {
    if (!containerRef.current || viewerRef.current) return;
    let cancelled = false;

    (async () => {
      const [{ Viewer }] = await Promise.all([
        import("@photo-sphere-viewer/core"),
        import("@photo-sphere-viewer/core/index.css" as any),
      ]);
      if (cancelled || !containerRef.current) return;

      const viewer = new Viewer({
        container:      containerRef.current,
        panorama:       panoramaUrl,
        navbar:         false,
        loadingTxt:     "",
        defaultZoomLvl: 0,
        minFov:         60,
        maxFov:         110,
        mousewheel:     false,
      });

      viewer.addEventListener("ready", () => {
        isReady.current = true;
        const pending = pendingUrl.current;
        if (pending) {
          pendingUrl.current = null;
          viewer.setPanorama(pending, { transition: TRANSITION, showLoader: false })
            .then(() => startSpin(viewer))
            .catch(() => startSpin(viewer));
        } else {
          startSpin(viewer);
        }
        onReady?.();
      });

      viewerRef.current = viewer;
    })();

    return () => {
      cancelled = true;
      if (viewerRef.current) {
        try { viewerRef.current.destroy(); } catch {}
        viewerRef.current = null;
        isReady.current   = false;
      }
    };
  }, []);

  // Panorama change
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || !isReady.current) {
      pendingUrl.current = panoramaUrl;
      return;
    }
    viewer.dynamics.position.stop();
    viewer.setPanorama(panoramaUrl, { transition: TRANSITION, showLoader: false })
      .then(() => startSpin(viewer))
      .catch(() => startSpin(viewer));
  }, [panoramaUrl]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full"
      style={{ zIndex: 0, pointerEvents: "none" }}
    />
  );
}
