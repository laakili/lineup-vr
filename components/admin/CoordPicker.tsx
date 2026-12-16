"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Coords { lat: number; lng: number; }
interface Props {
  coords?: Coords;
  onChange: (coords: Coords | undefined) => void;
}

const PIN_HTML = `
  <div style="display:flex;flex-direction:column;align-items:center">
    <div style="width:18px;height:18px;border-radius:50%;background:#ff4040;
      border:2.5px solid rgba(255,255,255,0.9);
      box-shadow:0 0 0 3px rgba(255,64,64,0.25),0 2px 8px rgba(0,0,0,0.5)"></div>
    <div style="width:2px;height:6px;background:rgba(255,64,64,0.7)"></div>
  </div>`;

export default function CoordPicker({ coords, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<L.Map | null>(null);
  const markerRef    = useRef<L.Marker | null>(null);
  const styleRef     = useRef(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    if (!styleRef.current) {
      styleRef.current = true;
      const s = document.createElement("style");
      s.textContent = `
        .coord-picker .leaflet-control-zoom a{background:rgba(18,18,18,0.95)!important;color:#fff!important;border-color:rgba(255,255,255,0.1)!important;}
        .coord-picker .leaflet-control-attribution{background:rgba(8,8,8,0.7)!important;color:rgba(255,255,255,0.2)!important;font-size:8px!important;padding:1px 5px!important;}
        .coord-picker .leaflet-control-attribution a{color:rgba(255,255,255,0.3)!important;}
        .coord-picker .leaflet-popup-content-wrapper{background:#141414!important;color:#fff!important;border:1px solid rgba(255,255,255,0.12)!important;border-radius:8px!important;}
        .coord-picker .leaflet-popup-tip{background:#141414!important;}
      `;
      document.head.appendChild(s);
    }

    const center: [number, number] = coords ? [coords.lat, coords.lng] : [20, 10];
    const zoom = coords ? 6 : 2;

    const map = L.map(containerRef.current, {
      center, zoom, minZoom: 2, worldCopyJump: true,
    });
    mapRef.current = map;

    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Esri", maxZoom: 19 }
    ).addTo(map);

    const icon = L.divIcon({ html: PIN_HTML, className: "", iconSize: [18, 24], iconAnchor: [9, 24] });

    if (coords) {
      markerRef.current = L.marker([coords.lat, coords.lng], { icon }).addTo(map);
    }

    map.on("click", (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng], { icon }).addTo(map);
      }
      onChange({ lat: parseFloat(lat.toFixed(6)), lng: parseFloat(lng.toFixed(6)) });
    });

    return () => { map.remove(); mapRef.current = null; markerRef.current = null; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* sync external coords changes (e.g. manual input) */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (coords) {
      const icon = L.divIcon({ html: PIN_HTML, className: "", iconSize: [18, 24], iconAnchor: [9, 24] });
      if (markerRef.current) {
        markerRef.current.setLatLng([coords.lat, coords.lng]);
      } else {
        markerRef.current = L.marker([coords.lat, coords.lng], { icon }).addTo(map);
      }
      map.setView([coords.lat, coords.lng], Math.max(map.getZoom(), 4));
    } else if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
  }, [coords?.lat, coords?.lng]);

  const clear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(undefined);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-white/40 text-xs flex items-center gap-1.5">
          <svg width="10" height="10" fill="rgba(255,255,255,0.3)" viewBox="0 0 24 24">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
          Localisation sur la carte
          <span style={{ color: "rgba(255,255,255,0.2)" }}>(optionnel)</span>
        </label>
        {coords && (
          <button onClick={clear} className="text-[10px] transition-colors hover:text-red-400"
            style={{ color: "rgba(255,255,255,0.25)" }}>
            Effacer le point
          </button>
        )}
      </div>

      {/* Map */}
      <div className="coord-picker rounded-xl overflow-hidden" style={{ height: 200, isolation: "isolate", border: "1px solid rgba(255,255,255,0.1)" }}>
        <div ref={containerRef} className="w-full h-full" />
      </div>

      {/* Coords display + manual inputs */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-white/30 text-[10px] mb-1 block">Latitude</label>
          <input
            type="number" step="0.000001"
            value={coords?.lat ?? ""}
            onChange={e => {
              const lat = parseFloat(e.target.value);
              if (!isNaN(lat)) onChange({ lat, lng: coords?.lng ?? 0 });
            }}
            placeholder="cliquez sur la carte…"
            className="w-full px-2.5 py-2 rounded-lg text-xs text-white outline-none font-mono"
            style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.08)", color: coords ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.3)" }}
          />
        </div>
        <div>
          <label className="text-white/30 text-[10px] mb-1 block">Longitude</label>
          <input
            type="number" step="0.000001"
            value={coords?.lng ?? ""}
            onChange={e => {
              const lng = parseFloat(e.target.value);
              if (!isNaN(lng)) onChange({ lat: coords?.lat ?? 0, lng });
            }}
            placeholder="cliquez sur la carte…"
            className="w-full px-2.5 py-2 rounded-lg text-xs text-white outline-none font-mono"
            style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.08)", color: coords ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.3)" }}
          />
        </div>
      </div>
      <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.18)" }}>
        Cliquez sur la carte pour placer le marqueur, ou saisissez les coordonnées manuellement.
      </p>
    </div>
  );
}
