"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { PhotoEntry } from "@/lib/photosData";
import type { VideoEntry } from "@/lib/videoData";

interface Props {
  panoramas: PhotoEntry[];
  videos:    VideoEntry[];
  height?:   number;
}

const MAP_STYLES = {
  satellite: {
    label: "Satellite",
    url:    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    labels: "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
    attr:   "Tiles &copy; Esri",
  },
  dark: {
    label: "Sombre",
    url:    "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    labels: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
    attr:   "Tiles &copy; Esri",
  },
  street: {
    label: "Rue",
    url:    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    labels: null,
    attr:   "Tiles &copy; Esri",
  },
  topo: {
    label: "Topo",
    url:    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    labels: null,
    attr:   "Tiles &copy; Esri",
  },
  natgeo: {
    label: "NatGeo",
    url:    "https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}",
    labels: null,
    attr:   "Tiles &copy; Esri — National Geographic",
  },
} as const;

type StyleKey = keyof typeof MAP_STYLES;

function photoMarkerHTML(active = false) {
  return `<div style="display:flex;flex-direction:column;align-items:center;filter:${active ? "drop-shadow(0 0 6px rgba(72,210,120,0.9))" : "none"}">
    <div style="width:28px;height:28px;border-radius:50%;background:${active ? "#48d278" : "#fff"};
      border:2.5px solid ${active ? "#48d278" : "rgba(255,255,255,0.95)"};
      box-shadow:0 0 0 3px ${active ? "rgba(72,210,120,0.3)" : "rgba(255,255,255,0.18)"},0 3px 14px rgba(0,0,0,0.55);
      display:flex;align-items:center;justify-content:center;
      font-size:9px;font-weight:800;color:${active ? "#fff" : "#000"};letter-spacing:-0.5px;cursor:pointer;">
      360
    </div>
    <div style="width:2px;height:7px;background:${active ? "rgba(72,210,120,0.8)" : "rgba(255,255,255,0.55)"};margin-top:1px;"></div>
  </div>`;
}

function videoMarkerHTML(active = false) {
  return `<div style="display:flex;flex-direction:column;align-items:center;filter:${active ? "drop-shadow(0 0 6px rgba(255,80,80,0.9))" : "none"}">
    <div style="width:28px;height:28px;border-radius:50%;background:#FF0000;
      border:2.5px solid rgba(255,100,100,0.9);
      box-shadow:0 0 0 3px ${active ? "rgba(255,0,0,0.4)" : "rgba(255,0,0,0.2)"},0 3px 14px rgba(0,0,0,0.55);
      display:flex;align-items:center;justify-content:center;cursor:pointer;">
      <svg width="9" height="9" viewBox="0 0 10 10" fill="white"><polygon points="2,1 9,5 2,9"/></svg>
    </div>
    <div style="width:2px;height:7px;background:rgba(255,80,80,0.6);margin-top:1px;"></div>
  </div>`;
}

function popupHTML(thumb: string, title: string, place: string, type: "photo" | "video", id?: string) {
  const badge = type === "photo"
    ? `<span style="background:rgba(72,210,120,0.9);color:#fff;padding:2px 7px;border-radius:4px;font-size:9px;font-weight:700;">360°</span>`
    : `<span style="background:#FF0000;color:#fff;padding:2px 7px;border-radius:4px;font-size:9px;font-weight:700;">▶ VIDÉO</span>`;
  const href = type === "photo" && id ? `/photos/${id}` : id ? `/videos/${id}` : "#";
  return `
    <div onclick="window.location='${href}'"
      style="background:#141414;color:#fff;border-radius:12px;overflow:hidden;
        width:210px;border:1px solid rgba(255,255,255,0.1);font-family:system-ui,sans-serif;cursor:pointer;">
      <div style="position:relative;aspect-ratio:16/9;overflow:hidden;">
        <img src="${thumb}" style="width:100%;height:100%;object-fit:cover;display:block;" />
        <div style="position:absolute;top:6px;left:6px;">${badge}</div>
      </div>
      <div style="padding:10px 12px 12px;">
        <div style="font-size:12px;font-weight:600;line-height:1.3;margin-bottom:4px;">${title}</div>
        <div style="font-size:10px;color:rgba(255,255,255,0.4);">📍 ${place}</div>
        <div style="margin-top:8px;font-size:10px;font-weight:600;color:${type === "photo" ? "#48d278" : "#ff6060"};">
          ${type === "photo" ? "Voir le panorama →" : "Voir la vidéo →"}
        </div>
      </div>
    </div>`;
}

export default function EsriMapSection({ panoramas, videos, height = 560 }: Props) {
  const containerRef  = useRef<HTMLDivElement>(null);
  const mapRef        = useRef<L.Map | null>(null);
  const markersRef    = useRef<L.LayerGroup | null>(null);
  const baseRef       = useRef<L.TileLayer | null>(null);
  const labelsRef     = useRef<L.TileLayer | null>(null);
  const styleInjected = useRef(false);

  const [activeStyle, setActiveStyle] = useState<StyleKey>("satellite");

  /* ── Init map once ── */
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [20, 10], zoom: 2,
      zoomControl: true, scrollWheelZoom: true,
      worldCopyJump: true, minZoom: 2,
    });
    mapRef.current = map;
    markersRef.current = L.layerGroup().addTo(map);

    if (!styleInjected.current) {
      styleInjected.current = true;
      const s = document.createElement("style");
      s.textContent = `
        .leaflet-popup-content-wrapper{background:transparent!important;box-shadow:none!important;padding:0!important;border-radius:12px!important;}
        .leaflet-popup-content{margin:0!important;}
        .leaflet-popup-tip-container{display:none!important;}
        .leaflet-popup-close-button{color:rgba(255,255,255,0.6)!important;font-size:18px!important;top:6px!important;right:8px!important;z-index:10;}
        .leaflet-popup-close-button:hover{color:#fff!important;}
        .leaflet-control-attribution{background:rgba(8,8,8,0.8)!important;color:rgba(255,255,255,0.3)!important;font-size:9px!important;padding:2px 7px!important;backdrop-filter:blur(6px);}
        .leaflet-control-attribution a{color:rgba(255,255,255,0.4)!important;}
        .leaflet-control-zoom a{background:rgba(15,15,15,0.92)!important;color:#fff!important;border-color:rgba(255,255,255,0.1)!important;}
        .leaflet-control-zoom a:hover{background:rgba(35,35,35,0.95)!important;}
      `;
      document.head.appendChild(s);
    }

    return () => { map.remove(); mapRef.current = null; markersRef.current = null; };
  }, []);

  /* ── Re-add markers whenever data changes ── */
  useEffect(() => {
    const group = markersRef.current;
    if (!group) return;
    group.clearLayers();

    panoramas.forEach(p => {
      if (!p.coords) return;
      L.marker([p.coords.lat, p.coords.lng], {
        icon: L.divIcon({ html: photoMarkerHTML(), className: "", iconSize: [28, 35], iconAnchor: [14, 35], popupAnchor: [0, -38] }),
      })
        .bindPopup(popupHTML(p.thumbnail, p.title, p.place, "photo", p.id), { maxWidth: 220, minWidth: 210 })
        .addTo(group);
    });

    videos.forEach(v => {
      if (!v.coords) return;
      L.marker([v.coords.lat, v.coords.lng], {
        icon: L.divIcon({ html: videoMarkerHTML(), className: "", iconSize: [28, 35], iconAnchor: [14, 35], popupAnchor: [0, -38] }),
      })
        .bindPopup(popupHTML(v.thumbnail, v.title, v.place, "video", v.id), { maxWidth: 220, minWidth: 210 })
        .addTo(group);
    });
  }, [panoramas, videos]);

  /* ── Swap tile layer ── */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (baseRef.current)   { map.removeLayer(baseRef.current);   baseRef.current   = null; }
    if (labelsRef.current) { map.removeLayer(labelsRef.current); labelsRef.current = null; }
    const cfg = MAP_STYLES[activeStyle];
    baseRef.current = L.tileLayer(cfg.url, { attribution: cfg.attr, maxZoom: 19 });
    baseRef.current.addTo(map);
    if (cfg.labels) {
      labelsRef.current = L.tileLayer(cfg.labels, { maxZoom: 19, opacity: 0.75 });
      labelsRef.current.addTo(map);
    }
    if (markersRef.current) map.addLayer(markersRef.current);
  }, [activeStyle]);

  const totalPts = panoramas.filter(p => p.coords).length + videos.filter(v => v.coords).length;

  return (
    <div className="relative w-full rounded-2xl overflow-hidden"
      style={{ height, border: "1px solid rgba(255,255,255,0.08)" }}>

      <div ref={containerRef} className="w-full h-full" />

      {/* Style switcher */}
      <div className="absolute top-3 left-3 z-[1000] flex items-center gap-1 p-1 rounded-xl"
        style={{ background: "rgba(10,10,10,0.88)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)" }}>
        {(Object.keys(MAP_STYLES) as StyleKey[]).map(key => (
          <button key={key} onClick={() => setActiveStyle(key)}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-200"
            style={{
              background: activeStyle === key ? "rgba(255,255,255,0.95)" : "transparent",
              color:      activeStyle === key ? "#000" : "rgba(255,255,255,0.5)",
              fontWeight: activeStyle === key ? 700 : 500,
            }}>
            {MAP_STYLES[key].label}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="absolute bottom-8 left-3 z-[1000] flex items-center gap-3 px-3 py-2 rounded-xl"
        style={{ background: "rgba(10,10,10,0.88)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)" }}>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-white flex items-center justify-center flex-shrink-0">
            <span style={{ fontSize: 5, fontWeight: 800, color: "#000" }}>360</span>
          </div>
          <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.55)" }}>Photo 360°</span>
        </div>
        <div className="w-px h-3" style={{ background: "rgba(255,255,255,0.12)" }} />
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
            <svg width="5" height="5" viewBox="0 0 9 9" fill="white"><polygon points="1,1 8,4.5 1,8"/></svg>
          </div>
          <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.55)" }}>Vidéo</span>
        </div>
        <div className="w-px h-3" style={{ background: "rgba(255,255,255,0.12)" }} />
        <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>{totalPts} pts</span>
      </div>
    </div>
  );
}
