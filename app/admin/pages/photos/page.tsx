"use client";

import { useState, useEffect, useRef } from "react";
import {
  getPhotos, upsertPhoto, deletePhoto, genPhotoId, genMarkerId,
  type PhotoEntry, type PsvMarker,
} from "@/lib/photosData";
import {
  Plus, Trash2, Edit2, Save, X, ExternalLink, Camera,
  Globe2, Upload, Link2, Eye, MapPin,
  Crosshair, AlertTriangle, Music2, FileText,
} from "lucide-react";
import dynamic from "next/dynamic";
const CoordPicker = dynamic(() => import("@/components/admin/CoordPicker"), { ssr: false });
import type { Article } from "@/lib/photosData";

const EMPTY_PHOTO: PhotoEntry = {
  id: "", title: "", place: "", resolution: "8K",
  thumbnail: "", panoramaUrl: "", trackUrl: "", description: "", tags: [], markers: [],
};

const EMPTY_MARKER: Omit<PsvMarker, "id"> = {
  yaw: 0, pitch: 0, type: "info", title: "", content: "", linkedSceneId: "",
};

type Tab = "infos" | "markers" | "article";

export default function AdminPhotos() {
  const [photos, setPhotos]         = useState<PhotoEntry[]>([]);
  const [editing, setEditing]       = useState<PhotoEntry | null>(null);
  const [saved, setSaved]           = useState(false);
  const [activeTab, setActiveTab]   = useState<Tab>("infos");
  const [thumbMode, setThumbMode]         = useState<"url" | "upload">("url");
  const [panoMode, setPanoMode]           = useState<"url" | "upload">("url");
  const [trackMode, setTrackMode]         = useState<"url" | "upload">("url");
  const [uploading, setUploading]         = useState(false);
  const [uploadingPano, setUploadingPano] = useState(false);
  const [uploadingTrack, setUploadingTrack] = useState(false);
  const [panoFileSize, setPanoFileSize]   = useState<number>(0);
  const [tagsInput, setTagsInput]   = useState("");
  const [newMarker, setNewMarker]   = useState<Omit<PsvMarker, "id"> | null>(null);
  const [editingMarker, setEditingMarker] = useState<PsvMarker | null>(null);
  const [expandedMarker, setExpandedMarker] = useState<string | null>(null);
  const [psvPreview, setPsvPreview] = useState(false);

  const fileRef       = useRef<HTMLInputElement>(null);
  const panoFileRef   = useRef<HTMLInputElement>(null);
  const trackFileRef  = useRef<HTMLInputElement>(null);
  const psvRef       = useRef<HTMLDivElement>(null);
  const psvInstance  = useRef<any>(null);
  const markerPlugin = useRef<any>(null);

  const reload = () => { getPhotos().then(setPhotos); };
  useEffect(() => { reload(); }, []);

  /* ── PSV preview dans le modal ─────────────────────────────── */
  useEffect(() => {
    if (!psvPreview || !editing?.panoramaUrl || !psvRef.current) return;

    let viewer: any = null;
    const init = async () => {
      const { Viewer }        = await import("@photo-sphere-viewer/core");
      const { MarkersPlugin } = await import("@photo-sphere-viewer/markers-plugin");

      const loadCss = (href: string, id: string) => {
        if (document.getElementById(id)) return;
        const l = document.createElement("link"); l.id = id; l.rel = "stylesheet"; l.href = href;
        document.head.appendChild(l);
      };
      loadCss("https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/core/index.min.css",           "psv-core-css");
      loadCss("https://cdn.jsdelivr.net/npm/@photo-sphere-viewer/markers-plugin/index.min.css", "psv-markers-css");

      const markers = (editing.markers ?? []).map(m => ({
        id:       m.id,
        position: { yaw: m.yaw, pitch: m.pitch },
        html:     `<div class="psv-admin-marker" title="${m.title}">${m.type === "arrow" ? "▶" : m.type === "link" ? "🔗" : "ℹ"}</div>`,
        anchor:   "bottom center",
        tooltip:  m.title,
      }));

      if (psvRef.current) psvRef.current.innerHTML = "";

      viewer = new Viewer({
        container: psvRef.current!,
        panorama:  editing.panoramaUrl,
        navbar:    false,
        plugins:   [[MarkersPlugin, { markers }]],
        defaultYaw: 0, defaultPitch: 0,
      });

      psvInstance.current  = viewer;
      markerPlugin.current = viewer.getPlugin(MarkersPlugin);

      // Click on panorama → open "add marker" with that position
      viewer.addEventListener("click", ({ data }: any) => {
        if (!data.rightclick) {
          setNewMarker({ ...EMPTY_MARKER, yaw: data.yaw, pitch: data.pitch });
          setEditingMarker(null);
        }
      });
    };

    init().catch(console.error);

    return () => {
      if (psvInstance.current) {
        try { psvInstance.current.destroy(); } catch (_) {}
        psvInstance.current = null; markerPlugin.current = null;
      }
    };
  }, [psvPreview, editing?.panoramaUrl]);

  /* ── Sync markers dans le viewer admin ─────────────────────── */
  const syncMarkers = (markers: PsvMarker[]) => {
    if (!markerPlugin.current) return;
    try {
      markerPlugin.current.clearMarkers();
      markers.forEach(m => {
        markerPlugin.current.addMarker({
          id: m.id,
          position: { yaw: m.yaw, pitch: m.pitch },
          html: `<div class="psv-admin-marker ${editingMarker?.id === m.id ? "active" : ""}" title="${m.title}">${m.type === "arrow" ? "▶" : m.type === "link" ? "🔗" : "ℹ"}</div>`,
          anchor: "bottom center",
          tooltip: m.title,
        });
      });
    } catch (_) {}
  };

  /* ── CRUD photos ─────────────────────────────────────────── */
  const openEdit = (p: PhotoEntry) => {
    setEditing({ ...p, markers: p.markers ?? [] });
    setTagsInput(p.tags?.join(", ") ?? "");
    setThumbMode("url");
    setPanoMode("url");
    setTrackMode("url");
    setPanoFileSize(0);
    setActiveTab("infos");
    setNewMarker(null);
    setEditingMarker(null);
    setPsvPreview(false);
  };

  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 2200); };

  const savePhoto = async () => {
    if (!editing) return;
    const tags = tagsInput.split(",").map(t => t.trim()).filter(Boolean);
    const p = { ...editing, tags };
    await upsertPhoto(p.id ? p : { ...p, id: genPhotoId() });
    reload();
    setEditing(null);
    setThumbMode("url");
    setPanoMode("url");
    setTrackMode("url");
    setPanoFileSize(0);
    setPsvPreview(false);
    flash();
  };

  const remove = async (id: string) => {
    if (!confirm("Supprimer cette photo ?")) return;
    await deletePhoto(id);
    reload();
  };

  const handleThumbFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    const r = new FileReader();
    r.onload = ev => { setEditing(prev => prev ? { ...prev, thumbnail: ev.target?.result as string } : null); setUploading(false); };
    r.readAsDataURL(file);
  };

  const handlePanoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setPanoFileSize(file.size);
    setUploadingPano(true);
    const r = new FileReader();
    r.onload = ev => {
      setEditing(prev => prev ? { ...prev, panoramaUrl: ev.target?.result as string } : null);
      setUploadingPano(false);
    };
    r.readAsDataURL(file);
  };

  const handleTrackFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploadingTrack(true);
    const r = new FileReader();
    r.onload = ev => {
      setEditing(prev => prev ? { ...prev, trackUrl: ev.target?.result as string } : null);
      setUploadingTrack(false);
    };
    r.readAsDataURL(file);
  };

  /* ── CRUD markers ─────────────────────────────────────────── */
  const addMarker = () => {
    if (!newMarker || !editing) return;
    const m: PsvMarker = { ...newMarker, id: genMarkerId() };
    const updated = [...(editing.markers ?? []), m];
    setEditing(prev => prev ? { ...prev, markers: updated } : null);
    syncMarkers(updated);
    setNewMarker(null);
  };

  const updateMarker = () => {
    if (!editingMarker || !editing) return;
    const updated = (editing.markers ?? []).map(m => m.id === editingMarker.id ? editingMarker : m);
    setEditing(prev => prev ? { ...prev, markers: updated } : null);
    syncMarkers(updated);
    setEditingMarker(null);
  };

  const deleteMarker = (id: string) => {
    if (!editing) return;
    const updated = (editing.markers ?? []).filter(m => m.id !== id);
    setEditing(prev => prev ? { ...prev, markers: updated } : null);
    syncMarkers(updated);
    if (editingMarker?.id === id) setEditingMarker(null);
  };

  const goToMarker = (m: PsvMarker) => {
    psvInstance.current?.animate({ yaw: m.yaw, pitch: m.pitch, zoom: 60, speed: "10rpm" });
  };

  /* ─────────────────────────────────────────────────────────── */
  return (
    <div className="p-6 space-y-6 max-w-5xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>Photos 360°</h1>
          <p className="text-white/30 text-sm mt-0.5">Panoramas, markers et visites virtuelles</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-emerald-400 text-xs font-medium">Sauvegardé ✓</span>}
          <a href="/photos" target="_blank"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-white/40 hover:text-white border border-white/10 hover:border-white/25 transition-all">
            <ExternalLink size={12} /> Voir la page
          </a>
          <button onClick={() => { setEditing({ ...EMPTY_PHOTO }); setTagsInput(""); setThumbMode("url"); setPanoMode("url"); setPanoFileSize(0); setActiveTab("infos"); setNewMarker(null); setPsvPreview(false); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-black bg-white hover:bg-white/90 transition-colors">
            <Plus size={12} /> Ajouter une photo
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total photos",        value: photos.length,                              color: "var(--alpine)" },
          { label: "360° actif",          value: photos.filter(p => p.panoramaUrl).length,  color: "#48d278" },
          { label: "Total markers",       value: photos.reduce((s, p) => s + (p.markers?.length ?? 0), 0), color: "rgba(255,160,40,.9)" },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-xl p-4 text-center"
            style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
            <p className="text-2xl font-bold mb-0.5" style={{ color }}>{value}</p>
            <p className="text-white/30 text-xs">{label}</p>
          </div>
        ))}
      </div>

      {/* Liste */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center px-5 py-4 border-b border-white/6">
          <h2 className="text-white font-semibold text-sm">
            Tous les panoramas <span className="text-white/30 font-normal">({photos.length})</span>
          </h2>
        </div>
        <div className="divide-y divide-white/5">
          {photos.map((p, i) => (
            <div key={p.id} className="flex items-center gap-4 px-5 py-3 hover:bg-white/2 transition-colors">
              <span className="text-white/20 text-xs w-5 text-center flex-shrink-0">{i + 1}</span>
              <div className="relative flex-shrink-0 rounded-lg overflow-hidden" style={{ width: "64px", aspectRatio: "1/1" }}>
                <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover"
                  onError={e => { (e.target as any).src = "https://placehold.co/64x64/161616/444?text=IMG"; }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{p.title || "Sans titre"}</p>
                <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                  <span className="text-white/30 text-xs flex items-center gap-1"><MapPin size={9} />{p.place}</span>
                  <span className="text-white/20 text-xs">·</span>
                  <span className="text-white/30 text-xs">{p.resolution}</span>
                  {(p.markers?.length ?? 0) > 0 && (
                    <span className="text-white/25 text-xs flex items-center gap-1">
                      <Crosshair size={9} />{p.markers!.length} marker{p.markers!.length > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-shrink-0">
                {p.panoramaUrl
                  ? <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold" style={{ background: "rgba(72,210,120,0.1)", color: "#48d278", border: "1px solid rgba(72,210,120,0.18)" }}><Globe2 size={9} /> 360° actif</span>
                  : <span className="px-2 py-0.5 rounded text-[10px]" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.22)" }}>Sans panorama</span>}
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <a href={`/photos/${p.id}`} target="_blank" className="p-1.5 rounded-lg text-white/25 hover:text-white transition-colors hover:bg-white/8"><Eye size={13} /></a>
                <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg text-white/30 hover:text-white transition-colors hover:bg-white/8"><Edit2 size={13} /></button>
                <button onClick={() => remove(p.id)} className="p-1.5 rounded-lg text-white/30 hover:text-red-400 transition-colors hover:bg-red-400/10"><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {photos.length === 0 && (
            <div className="py-16 text-center">
              <Camera size={32} className="text-white/10 mx-auto mb-3" />
              <p className="text-white/25 text-sm">Aucune photo. Cliquez sur "Ajouter une photo".</p>
            </div>
          )}
        </div>
      </div>

      {/* ════ MODAL ════════════════════════════════════════════════ */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" style={{ backdropFilter: "blur(10px)" }}>
          <div className="w-full max-w-3xl rounded-2xl overflow-hidden flex flex-col" style={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.12)", maxHeight: "92vh" }}>

            {/* Header modal */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 flex-shrink-0">
              <h3 className="text-white font-semibold text-sm">{editing.id ? "Modifier la photo" : "Ajouter une photo 360°"}</h3>
              <button onClick={() => { setEditing(null); setPsvPreview(false); }} className="text-white/40 hover:text-white transition-colors"><X size={16} /></button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-white/8 flex-shrink-0">
              {(["infos", "markers", "article"] as Tab[]).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className="px-5 py-3 text-xs font-medium transition-colors relative"
                  style={{ color: activeTab === tab ? "white" : "rgba(255,255,255,0.35)" }}>
                  {tab === "infos" ? "Informations" : tab === "markers" ? `Markers (${editing.markers?.length ?? 0})` : "Article"}
                  {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: "var(--alpine)" }} />}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto">

              {/* ── Tab Infos ── */}
              {activeTab === "infos" && (
                <div className="p-5 space-y-4">

                  {editing.thumbnail && (
                    <div className="rounded-xl overflow-hidden" style={{ aspectRatio: "16/9", maxHeight: "160px" }}>
                      <img src={editing.thumbnail} alt="" className="w-full h-full object-cover"
                        onError={e => { (e.target as any).style.display = "none"; }} />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="text-white/40 text-xs mb-1 block">Titre *</label>
                      <input value={editing.title}
                        onChange={e => setEditing(p => p ? { ...p, title: e.target.value } : null)}
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                        style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                    </div>
                    <div>
                      <label className="text-white/40 text-xs mb-1 block">Lieu (Ville, Pays)</label>
                      <input value={editing.place}
                        onChange={e => setEditing(p => p ? { ...p, place: e.target.value } : null)}
                        placeholder="Ex: Marrakech, Maroc"
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                        style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                    </div>
                  </div>

                  {/* CoordPicker — juste après le lieu */}
                  <CoordPicker
                    coords={editing.coords}
                    onChange={c => setEditing(p => p ? { ...p, coords: c } : null)}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-white/40 text-xs mb-1 block">Année</label>
                      <input type="number" min={2000} max={2099}
                        value={editing.year ?? ""}
                        onChange={e => setEditing(p => p ? { ...p, year: e.target.value ? +e.target.value : undefined } : null)}
                        placeholder={String(new Date().getFullYear())}
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                        style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                    </div>
                    <div>
                      <label className="text-white/40 text-xs mb-1 block">Résolution</label>
                      <select value={editing.resolution}
                        onChange={e => setEditing(p => p ? { ...p, resolution: e.target.value } : null)}
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                        style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }}>
                        {["4K", "6K", "8K", "12K", "16K"].map(r => <option key={r} value={r} style={{ background: "#1a1a1a" }}>{r}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-white/40 text-xs mb-1 block">Description</label>
                    <textarea rows={3} value={editing.description}
                      onChange={e => setEditing(p => p ? { ...p, description: e.target.value } : null)}
                      className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none resize-none leading-relaxed"
                      style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                  </div>

                  <div>
                    <label className="text-white/40 text-xs mb-1 block">Tags (séparés par des virgules)</label>
                    <input value={tagsInput} onChange={e => setTagsInput(e.target.value)}
                      placeholder="Montagne, Neige, France"
                      className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                      style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                  </div>

                  {/* Miniature */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-white/40 text-xs">Miniature *</label>
                      <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
                        {(["url", "upload"] as const).map(mode => (
                          <button key={mode} onClick={() => setThumbMode(mode)}
                            className="flex items-center gap-1 px-2.5 py-1 text-[11px] transition-colors"
                            style={{ background: thumbMode === mode ? "rgba(255,255,255,0.12)" : "transparent", color: thumbMode === mode ? "white" : "rgba(255,255,255,0.35)" }}>
                            {mode === "url" ? <><Link2 size={10} /> URL</> : <><Upload size={10} /> Fichier</>}
                          </button>
                        ))}
                      </div>
                    </div>
                    {thumbMode === "url"
                      ? <input value={editing.thumbnail.startsWith("data:") ? "" : editing.thumbnail}
                          onChange={e => setEditing(p => p ? { ...p, thumbnail: e.target.value } : null)}
                          placeholder="https://…"
                          className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                          style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                      : <>
                          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleThumbFile} />
                          <button onClick={() => fileRef.current?.click()}
                            className="w-full py-4 rounded-xl flex flex-col items-center gap-2"
                            style={{ background: "#0f0f0f", border: "2px dashed rgba(255,255,255,0.1)" }}>
                            {uploading ? <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white animate-spin" /> : <>
                              <Upload size={16} style={{ color: "rgba(255,255,255,0.3)" }} />
                              <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                                {editing.thumbnail.startsWith("data:") ? "Image chargée — changer" : "Choisir une image"}
                              </span>
                            </>}
                          </button>
                        </>}
                  </div>

                  {/* Panorama 360° — URL ou Fichier */}
                  <div className="rounded-xl p-4 space-y-3" style={{ background: "rgba(56,184,232,0.04)", border: "1px solid rgba(56,184,232,0.14)" }}>
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: "rgba(56,184,232,0.8)" }}>
                        <Globe2 size={12} /> Photo 360° (équirectangulaire)
                      </label>
                      {/* Toggle URL / Fichier */}
                      <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid rgba(56,184,232,0.2)" }}>
                        {(["url", "upload"] as const).map(mode => (
                          <button key={mode} onClick={() => setPanoMode(mode)}
                            className="flex items-center gap-1 px-2.5 py-1 text-[11px] transition-colors"
                            style={{
                              background: panoMode === mode ? "rgba(56,184,232,0.18)" : "transparent",
                              color:      panoMode === mode ? "#38b8e8" : "rgba(255,255,255,0.35)",
                            }}>
                            {mode === "url" ? <><Link2 size={10} /> URL</> : <><Upload size={10} /> Fichier</>}
                          </button>
                        ))}
                      </div>
                    </div>

                    {panoMode === "url" ? (
                      <input value={editing.panoramaUrl.startsWith("data:") ? "" : editing.panoramaUrl}
                        onChange={e => setEditing(p => p ? { ...p, panoramaUrl: e.target.value } : null)}
                        placeholder="https://example.com/panorama-equirectangulaire.jpg"
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                        style={{ background: "#0f0f0f", border: "1px solid rgba(56,184,232,0.18)" }}
                      />
                    ) : (
                      <>
                        <input ref={panoFileRef} type="file" accept="image/*" className="hidden" onChange={handlePanoFile} />
                        <button onClick={() => panoFileRef.current?.click()}
                          className="w-full py-6 rounded-xl flex flex-col items-center gap-2 transition-colors"
                          style={{ background: "#0f0f0f", border: `2px dashed ${editing.panoramaUrl.startsWith("data:") ? "rgba(56,184,232,0.35)" : "rgba(56,184,232,0.15)"}` }}>
                          {uploadingPano ? (
                            <div className="flex flex-col items-center gap-2">
                              <div className="w-6 h-6 rounded-full border-2 border-white/20 border-t-[#38b8e8] animate-spin" />
                              <span className="text-xs" style={{ color: "rgba(56,184,232,0.6)" }}>Chargement…</span>
                            </div>
                          ) : editing.panoramaUrl.startsWith("data:") ? (
                            <div className="flex flex-col items-center gap-1">
                              <Globe2 size={22} style={{ color: "#38b8e8" }} />
                              <span className="text-xs font-medium" style={{ color: "#38b8e8" }}>Photo 360° chargée</span>
                              <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                                {(panoFileSize / 1024 / 1024).toFixed(1)} Mo — Cliquer pour changer
                              </span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-1">
                              <Upload size={22} style={{ color: "rgba(56,184,232,0.4)" }} />
                              <span className="text-xs" style={{ color: "rgba(56,184,232,0.6)" }}>Cliquer pour charger une photo 360°</span>
                              <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>JPG, PNG — format équirectangulaire 2:1</span>
                            </div>
                          )}
                        </button>

                        {panoFileSize > 0 && (
                          <p className="text-[10px]" style={{ color: "rgba(56,184,232,0.5)" }}>
                            {(panoFileSize / 1024 / 1024).toFixed(1)} Mo — sera uploadé dans Supabase Storage
                          </p>
                        )}
                      </>
                    )}

                    {/* Effacer */}
                    {editing.panoramaUrl && (
                      <div className="flex justify-end">
                        <button onClick={() => { setEditing(p => p ? { ...p, panoramaUrl: "" } : null); setPanoFileSize(0); }}
                          className="text-[10px] hover:text-red-400 transition-colors" style={{ color: "rgba(255,255,255,0.2)" }}>
                          Effacer le panorama
                        </button>
                      </div>
                    )}

                    <p className="text-[10px] leading-relaxed" style={{ color: "rgba(255,255,255,0.2)" }}>
                      Format 2:1 (ex : 8000×4000 px). Compatible Insta360, GoPro Max, Ricoh Theta.
                      Une fois chargé, allez dans l'onglet <strong style={{ color: "rgba(56,184,232,0.6)" }}>Markers</strong> pour placer des points d'intérêt.
                    </p>
                  </div>


                  {/* Track audio */}
                  <div className="rounded-xl p-4 space-y-3" style={{ background: "rgba(168,85,247,0.04)", border: "1px solid rgba(168,85,247,0.15)" }}>
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: "rgba(168,85,247,0.85)" }}>
                        <Music2 size={12} /> Track audio ambiant (opt.)
                      </label>
                      <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid rgba(168,85,247,0.2)" }}>
                        {(["url", "upload"] as const).map(mode => (
                          <button key={mode} onClick={() => setTrackMode(mode)}
                            className="flex items-center gap-1 px-2.5 py-1 text-[11px] transition-colors"
                            style={{
                              background: trackMode === mode ? "rgba(168,85,247,0.18)" : "transparent",
                              color:      trackMode === mode ? "#a855f7" : "rgba(255,255,255,0.35)",
                            }}>
                            {mode === "url" ? <><Link2 size={10} /> URL</> : <><Upload size={10} /> Fichier</>}
                          </button>
                        ))}
                      </div>
                    </div>

                    {trackMode === "url" ? (
                      <input value={(editing.trackUrl ?? "").startsWith("data:") ? "" : (editing.trackUrl ?? "")}
                        onChange={e => setEditing(p => p ? { ...p, trackUrl: e.target.value } : null)}
                        placeholder="https://example.com/ambient.mp3"
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                        style={{ background: "#0f0f0f", border: "1px solid rgba(168,85,247,0.18)" }}
                      />
                    ) : (
                      <>
                        <input ref={trackFileRef} type="file" accept="audio/*" className="hidden" onChange={handleTrackFile} />
                        <button onClick={() => trackFileRef.current?.click()}
                          className="w-full py-5 rounded-xl flex flex-col items-center gap-2 transition-colors"
                          style={{ background: "#0f0f0f", border: `2px dashed ${(editing.trackUrl ?? "").startsWith("data:") ? "rgba(168,85,247,0.35)" : "rgba(168,85,247,0.15)"}` }}>
                          {uploadingTrack ? (
                            <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-purple-400 animate-spin" />
                          ) : (editing.trackUrl ?? "").startsWith("data:") ? (
                            <div className="flex flex-col items-center gap-1">
                              <Music2 size={20} style={{ color: "#a855f7" }} />
                              <span className="text-xs font-medium" style={{ color: "#a855f7" }}>Audio chargé — cliquer pour changer</span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-1">
                              <Upload size={18} style={{ color: "rgba(168,85,247,0.45)" }} />
                              <span className="text-xs" style={{ color: "rgba(168,85,247,0.65)" }}>MP3, OGG, WAV, M4A</span>
                            </div>
                          )}
                        </button>
                      </>
                    )}

                    {editing.trackUrl && (
                      <div className="flex items-center justify-between">
                        {!editing.trackUrl.startsWith("data:") && editing.trackUrl && (
                          <audio controls src={editing.trackUrl} className="h-7 flex-1 mr-3" style={{ filter: "invert(1) hue-rotate(200deg) opacity(0.6)" }} />
                        )}
                        <button onClick={() => setEditing(p => p ? { ...p, trackUrl: "" } : null)}
                          className="text-[10px] hover:text-red-400 transition-colors ml-auto" style={{ color: "rgba(255,255,255,0.2)" }}>
                          Effacer le track
                        </button>
                      </div>
                    )}

                    <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.2)" }}>
                      Musique ambiante diffusée en boucle lors de la visite du panorama.
                    </p>
                  </div>
                </div>
              )}

              {/* ── Tab Markers ── */}
              {activeTab === "markers" && (
                <div className="flex flex-col" style={{ minHeight: "400px" }}>

                  {/* Viewer PSV */}
                  {editing.panoramaUrl ? (
                    <div className="relative" style={{ height: "320px", background: "#0a0a0a" }}>
                      {!psvPreview ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                          <img src={editing.thumbnail} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" style={{ filter: "blur(6px)" }} />
                          <div className="relative text-center">
                            <Globe2 size={28} className="mx-auto mb-2" style={{ color: "rgba(56,184,232,0.5)" }} />
                            <p className="text-white/40 text-sm mb-3">Activez la prévisualisation pour placer des markers</p>
                            <button onClick={() => setPsvPreview(true)}
                              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white mx-auto transition-opacity hover:opacity-85"
                              style={{ background: "var(--primary)" }}>
                              <Eye size={13} /> Ouvrir le viewer 360°
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div ref={psvRef} className="absolute inset-0" />
                          <div className="absolute top-2 left-2 z-10 px-3 py-1.5 rounded-xl text-[11px] text-white/60"
                            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.1)" }}>
                            <Crosshair size={10} className="inline mr-1" /> Cliquez sur le panorama pour ajouter un marker
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center p-6 text-center"
                      style={{ height: "160px", background: "rgba(255,255,255,0.02)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                      <div>
                        <Globe2 size={24} className="mx-auto mb-2" style={{ color: "rgba(255,255,255,0.15)" }} />
                        <p className="text-white/30 text-xs">Configurez d'abord l'URL du panorama dans l'onglet Informations</p>
                      </div>
                    </div>
                  )}

                  {/* Form ajout / édition marker ── composant partagé */}
                  {(newMarker || editingMarker) && (() => {
                    const isNew = !!newMarker;
                    const m = newMarker ?? editingMarker!;
                    const set = isNew
                      ? (fn: (prev: any) => any) => setNewMarker(fn)
                      : (fn: (prev: any) => any) => setEditingMarker(fn);
                    const accentColor = isNew ? "#38b8e8" : "rgba(255,160,40,0.9)";
                    const bgColor     = isNew ? "rgba(56,184,232,0.05)"  : "rgba(255,160,40,0.05)";
                    const borderColor = isNew ? "rgba(56,184,232,0.12)"  : "rgba(255,160,40,0.12)";

                    const MARKER_OPTIONS = [
                      { value: "info",     label: "ℹ Info",        desc: "Bulle d'information" },
                      { value: "link",     label: "🔗 Lien scène",  desc: "Navigue vers un autre panorama" },
                      { value: "arrow",    label: "▶ Flèche",       desc: "Direction/orientation" },
                      { value: "pin",      label: "📍 Pin",          desc: "Épingle colorée" },
                      { value: "text",     label: "T Texte",         desc: "Label textuel flottant" },
                      { value: "hotspot",  label: "⊕ Hotspot",      desc: "Zone interactive pulsante" },
                      { value: "waypoint", label: "◎ Waypoint",     desc: "Point de parcours numéroté" },
                    ];

                    return (
                      <div className="p-4 space-y-3" style={{ background: bgColor, borderBottom: `1px solid ${borderColor}` }}>
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-semibold" style={{ color: accentColor }}>
                            {isNew
                              ? <><Plus size={11} className="inline mr-1" />Nouveau marker · Yaw {m.yaw.toFixed(2)} / Pitch {m.pitch.toFixed(2)}</>
                              : <><Edit2 size={11} className="inline mr-1" />Modifier le marker</>}
                          </p>
                          <button onClick={() => isNew ? setNewMarker(null) : setEditingMarker(null)} className="text-white/30 hover:text-white transition-colors"><X size={13} /></button>
                        </div>

                        {/* Sélecteur de type — grille visuelle */}
                        <div>
                          <label className="text-white/40 text-[10px] mb-1.5 block">Type de marker</label>
                          <div className="grid grid-cols-4 gap-1.5">
                            {MARKER_OPTIONS.map(opt => (
                              <button key={opt.value} onClick={() => set((prev: any) => ({ ...prev, type: opt.value }))}
                                title={opt.desc}
                                className="flex flex-col items-center gap-1 py-2 px-1 rounded-lg text-[10px] transition-all"
                                style={{
                                  background: m.type === opt.value ? "rgba(56,184,232,0.15)" : "rgba(255,255,255,0.04)",
                                  border: `1px solid ${m.type === opt.value ? "rgba(56,184,232,0.4)" : "rgba(255,255,255,0.08)"}`,
                                  color: m.type === opt.value ? "#38b8e8" : "rgba(255,255,255,0.45)",
                                  fontWeight: m.type === opt.value ? 600 : 400,
                                }}>
                                <span className="text-sm leading-none">{opt.label.split(" ")[0]}</span>
                                <span className="truncate w-full text-center">{opt.label.split(" ").slice(1).join(" ")}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="col-span-2">
                            <label className="text-white/40 text-[10px] mb-1 block">Titre *</label>
                            <input value={m.title} onChange={e => set((prev: any) => ({ ...prev, title: e.target.value }))}
                              placeholder="Ex: Vue sur le sommet"
                              className="w-full px-3 py-2 rounded-lg text-xs text-white outline-none"
                              style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                          </div>
                          {/* Couleur pin */}
                          {m.type === "pin" && (
                            <div>
                              <label className="text-white/40 text-[10px] mb-1 block">Couleur</label>
                              <div className="flex items-center gap-2">
                                <input type="color" value={(m as any).pinColor ?? "#38b8e8"}
                                  onChange={e => set((prev: any) => ({ ...prev, pinColor: e.target.value }))}
                                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                                <span className="text-white/40 text-[10px]">{(m as any).pinColor ?? "#38b8e8"}</span>
                              </div>
                            </div>
                          )}
                          {/* Numéro waypoint */}
                          {m.type === "waypoint" && (
                            <div>
                              <label className="text-white/40 text-[10px] mb-1 block">N° étape</label>
                              <input type="number" min={1} value={(m as any).waypointIndex ?? 1}
                                onChange={e => set((prev: any) => ({ ...prev, waypointIndex: +e.target.value }))}
                                className="w-full px-3 py-2 rounded-lg text-xs text-white outline-none"
                                style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="text-white/40 text-[10px] mb-1 block">
                            {m.type === "text" ? "Texte affiché" : "Description (survol)"}
                          </label>
                          <input value={m.content ?? ""} onChange={e => set((prev: any) => ({ ...prev, content: e.target.value }))}
                            placeholder={m.type === "text" ? "Texte visible sur le panorama" : "Description affichée au survol"}
                            className="w-full px-3 py-2 rounded-lg text-xs text-white outline-none"
                            style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                        </div>

                        {(m.type === "link" || m.type === "waypoint") && (
                          <div>
                            <label className="text-white/40 text-[10px] mb-1 block">Lien vers panorama</label>
                            <select value={m.linkedSceneId ?? ""} onChange={e => set((prev: any) => ({ ...prev, linkedSceneId: e.target.value }))}
                              className="w-full px-3 py-2 rounded-lg text-xs text-white outline-none"
                              style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }}>
                              <option value="" style={{ background: "#1a1a1a" }}>— Sélectionner une photo —</option>
                              {photos.filter(p => p.id !== editing?.id && p.panoramaUrl).map(p => (
                                <option key={p.id} value={p.id} style={{ background: "#1a1a1a" }}>{p.title}</option>
                              ))}
                            </select>
                          </div>
                        )}

                        <button onClick={isNew ? addMarker : updateMarker} disabled={!m.title}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-85 disabled:opacity-40"
                          style={{ background: isNew ? "#1a6b3a" : "rgba(255,160,40,0.7)" }}>
                          {isNew ? <><Plus size={11} /> Ajouter</> : <><Save size={11} /> Mettre à jour</>}
                        </button>
                      </div>
                    );
                  })()}

                  {/* Liste markers */}
                  {(() => {
                    const MARKER_ICON: Record<string, string> = {
                      info: "ℹ", link: "🔗", arrow: "▶", pin: "📍", text: "T", hotspot: "⊕", waypoint: "◎",
                    };
                    return (
                      <div className="p-4 space-y-2">
                        {(editing.markers ?? []).length === 0 ? (
                          <div className="text-center py-8">
                            <Crosshair size={24} className="mx-auto mb-2" style={{ color: "rgba(255,255,255,0.1)" }} />
                            <p className="text-white/25 text-xs">
                              {editing.panoramaUrl
                                ? "Activez le viewer et cliquez sur le panorama pour ajouter des markers"
                                : "Ajoutez d'abord l'URL du panorama"}
                            </p>
                          </div>
                        ) : (
                          (editing.markers ?? []).map(m => (
                            <div key={m.id} className="rounded-xl overflow-hidden" style={{ background: "#141414", border: `1px solid ${editingMarker?.id === m.id ? "rgba(255,160,40,0.3)" : "rgba(255,255,255,0.07)"}` }}>
                              <div className="flex items-center gap-3 px-3 py-2.5">
                                <span className="text-sm flex-shrink-0 w-5 text-center"
                                  style={{ color: m.type === "pin" ? (m.pinColor ?? "#38b8e8") : undefined }}>
                                  {MARKER_ICON[m.type] ?? "·"}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <p className="text-white text-xs font-medium truncate">{m.title}</p>
                                  <p className="text-white/30 text-[10px]">{m.type} · Yaw {m.yaw.toFixed(2)} · Pitch {m.pitch.toFixed(2)}</p>
                                </div>
                                <div className="flex items-center gap-1 flex-shrink-0">
                                  {psvPreview && (
                                    <button onClick={() => goToMarker(m)} title="Aller à ce marker"
                                      className="p-1.5 rounded-lg text-white/25 hover:text-white transition-colors hover:bg-white/8">
                                      <Crosshair size={12} />
                                    </button>
                                  )}
                                  <button onClick={() => { setEditingMarker(m); setNewMarker(null); }}
                                    className="p-1.5 rounded-lg text-white/25 hover:text-white transition-colors hover:bg-white/8">
                                    <Edit2 size={12} />
                                  </button>
                                  <button onClick={() => deleteMarker(m.id)}
                                    className="p-1.5 rounded-lg text-white/25 hover:text-red-400 transition-colors hover:bg-red-400/10">
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* ── Tab Article ── */}
              {activeTab === "article" && (() => {
                const art: Article = editing.article ?? { title: "", paragraphs: [], images: [] };
                const setArt = (fn: (a: Article) => Article) =>
                  setEditing(prev => prev ? { ...prev, article: fn(art) } : null);

                return (
                  <div className="p-5 space-y-5">
                    <p className="text-white/30 text-xs">
                      L'article s'affiche sous la section "À propos" sur la page de la photo.
                    </p>

                    {/* Titre */}
                    <div>
                      <label className="text-white/40 text-xs mb-1 block">Titre de l'article</label>
                      <input value={art.title}
                        onChange={e => setArt(a => ({ ...a, title: e.target.value }))}
                        placeholder="Ex: Histoire du lieu, contexte géographique…"
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                        style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                    </div>

                    {/* Paragraphes */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-white/40 text-xs">Paragraphes</label>
                        <button
                          onClick={() => setArt(a => ({ ...a, paragraphs: [...(a.paragraphs ?? []), ""] }))}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-white transition-colors"
                          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}>
                          <Plus size={11} /> Ajouter
                        </button>
                      </div>
                      <div className="space-y-2">
                        {(art.paragraphs ?? []).length === 0 && (
                          <p className="text-white/20 text-xs text-center py-4">Aucun paragraphe. Cliquez sur "Ajouter".</p>
                        )}
                        {(art.paragraphs ?? []).map((para, i) => (
                          <div key={i} className="flex gap-2">
                            <textarea
                              rows={3}
                              value={para}
                              onChange={e => setArt(a => {
                                const ps = [...(a.paragraphs ?? [])];
                                ps[i] = e.target.value;
                                return { ...a, paragraphs: ps };
                              })}
                              placeholder={`Paragraphe ${i + 1}…`}
                              className="flex-1 px-3 py-2.5 rounded-xl text-sm text-white outline-none resize-none"
                              style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                            <button
                              onClick={() => setArt(a => ({ ...a, paragraphs: (a.paragraphs ?? []).filter((_, j) => j !== i) }))}
                              className="p-2 rounded-lg text-white/20 hover:text-red-400 transition-colors self-start mt-1">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Images */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-white/40 text-xs">Photos de l'article</label>
                        <button
                          onClick={() => setArt(a => ({ ...a, images: [...(a.images ?? []), { url: "", caption: "" }] }))}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-white transition-colors"
                          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}>
                          <Plus size={11} /> Ajouter une photo
                        </button>
                      </div>
                      <div className="space-y-3">
                        {(art.images ?? []).length === 0 && (
                          <p className="text-white/20 text-xs text-center py-4">Aucune image.</p>
                        )}
                        {(art.images ?? []).map((img, i) => (
                          <div key={i} className="rounded-xl p-3 space-y-2" style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.07)" }}>
                            <div className="flex items-center justify-between">
                              <span className="text-white/30 text-[10px]">Image {i + 1}</span>
                              <button
                                onClick={() => setArt(a => ({ ...a, images: (a.images ?? []).filter((_, j) => j !== i) }))}
                                className="p-1 rounded text-white/20 hover:text-red-400 transition-colors">
                                <Trash2 size={11} />
                              </button>
                            </div>
                            {img.url && (
                              <div className="rounded-lg overflow-hidden" style={{ maxHeight: "120px" }}>
                                <img src={img.url} alt="" className="w-full h-full object-cover"
                                  onError={e => { (e.target as any).style.display = "none"; }} />
                              </div>
                            )}
                            <input
                              value={img.url}
                              onChange={e => setArt(a => {
                                const imgs = [...(a.images ?? [])];
                                imgs[i] = { ...imgs[i], url: e.target.value };
                                return { ...a, images: imgs };
                              })}
                              placeholder="URL de l'image https://…"
                              className="w-full px-3 py-2 rounded-lg text-xs text-white outline-none"
                              style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                            <input
                              value={img.caption ?? ""}
                              onChange={e => setArt(a => {
                                const imgs = [...(a.images ?? [])];
                                imgs[i] = { ...imgs[i], caption: e.target.value };
                                return { ...a, images: imgs };
                              })}
                              placeholder="Légende (optionnel)"
                              className="w-full px-3 py-2 rounded-lg text-xs text-white outline-none"
                              style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Footer */}
            <div className="flex gap-2 px-5 py-4 border-t border-white/8 flex-shrink-0">
              <button onClick={savePhoto}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-85"
                style={{ background: "#1a6b3a" }}>
                <Save size={13} /> Sauvegarder
              </button>
              <button onClick={() => { setEditing(null); setPsvPreview(false); }}
                className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white border border-white/10 transition-colors">
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Styles markers admin */}
      <style>{`
        .psv-admin-marker {
          width: 28px; height: 28px; border-radius: 50%;
          background: rgba(26,58,122,0.85); color: white;
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; cursor: pointer;
          border: 2px solid rgba(56,184,232,0.5);
          transition: transform 0.15s;
        }
        .psv-admin-marker:hover,
        .psv-admin-marker.active { transform: scale(1.25); border-color: rgba(255,160,40,0.8); }
      `}</style>
    </div>
  );
}
