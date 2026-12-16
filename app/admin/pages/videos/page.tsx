"use client";

import { useState, useEffect, useRef } from "react";
import { getVideos, upsertVideo, deleteVideo, genVideoId, type VideoEntry, type Article, type VideoType } from "@/lib/videoData";
import { getPagesData, updatePageHero } from "@/lib/pageStore";
import { Plus, Trash2, Edit2, Save, X, ExternalLink, Play, Youtube, Upload, Link2 } from "lucide-react";
import dynamic from "next/dynamic";
const CoordPicker = dynamic(() => import("@/components/admin/CoordPicker"), { ssr: false });

type VideoTab = "infos" | "article";

const EMPTY: VideoEntry = { id: "", youtubeId: "", title: "", place: "", duration: "", quality: "4K 360°", thumbnail: "" };

export default function AdminVideos() {
  const [hero, setHero]         = useState({ title: "", subtitle: "", badge: "" });
  const [videos, setVideos]     = useState<VideoEntry[]>([]);
  const [editing, setEditing]   = useState<VideoEntry | null>(null);
  const [heroEdit, setHeroEdit] = useState(false);
  const [saved, setSaved]       = useState(false);
  const [thumbMode, setThumbMode]   = useState<"url" | "upload">("url");
  const [uploading, setUploading]   = useState(false);
  const [activeTab, setActiveTab]   = useState<VideoTab>("infos");
  const fileRef = useRef<HTMLInputElement>(null);

  const reload = () => { getVideos().then(setVideos); };

  const openEdit = (v: VideoEntry) => {
    setEditing(v);
    setThumbMode("url");
    setActiveTab("infos");
  };

  useEffect(() => {
    reload();
    const d = getPagesData();
    setHero(d.videos.hero);
  }, []);

  const saveHero = () => { updatePageHero("videos", hero); setHeroEdit(false); flash(); };

  const saveVideo = async () => {
    if (!editing) return;
    const v = editing.id ? editing : { ...editing, id: genVideoId() };
    await upsertVideo(v);
    reload();
    setEditing(null);
    setThumbMode("url");
    setActiveTab("infos");
    flash();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target?.result as string;
      setEditing(prev => prev ? { ...prev, thumbnail: dataUrl } : null);
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const remove = async (id: string) => { await deleteVideo(id); reload(); };
  const flash  = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="p-6 space-y-6 max-w-5xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>Vidéos 4K / 360°</h1>
          <p className="text-white/30 text-sm mt-0.5">Gérer toutes les vidéos du site</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-emerald-400 text-xs font-medium">Sauvegardé ✓</span>}
          <a href="/videos" target="_blank"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-white/40 hover:text-white border border-white/10 hover:border-white/25 transition-all">
            <ExternalLink size={12} /> Voir la page
          </a>
          <button onClick={() => { setEditing({ ...EMPTY }); setThumbMode("url"); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-black bg-white hover:bg-white/90 transition-colors">
            <Plus size={12} /> Ajouter une vidéo
          </button>
        </div>
      </div>

      {/* Hero section */}
      <div className="rounded-2xl p-5 space-y-4" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between">
          <h2 className="text-white font-semibold text-sm">Section Hero de la page</h2>
          <button onClick={() => setHeroEdit(!heroEdit)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-white/50 hover:text-white transition-colors border border-white/10">
            <Edit2 size={11} /> Modifier
          </button>
        </div>
        {heroEdit ? (
          <div className="space-y-3">
            {(["badge", "title", "subtitle"] as const).map(field => (
              <div key={field}>
                <label className="text-white/40 text-xs mb-1 block capitalize">{field}</label>
                <input value={hero[field]} onChange={e => setHero(h => ({ ...h, [field]: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                  style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
              </div>
            ))}
            <div className="flex gap-2 pt-1">
              <button onClick={saveHero} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white"
                style={{ background: "var(--primary)" }}>
                <Save size={11} /> Sauvegarder
              </button>
              <button onClick={() => setHeroEdit(false)} className="px-4 py-2 rounded-xl text-xs text-white/40 hover:text-white border border-white/10">Annuler</button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div><span className="text-white/30">Badge : </span><span className="text-white/60">{hero.badge || "—"}</span></div>
            <div><span className="text-white/30">Titre : </span><span className="text-white/60">{hero.title || "—"}</span></div>
            <div><span className="text-white/30">Sous-titre : </span><span className="text-white/60 truncate">{hero.subtitle || "—"}</span></div>
          </div>
        )}
      </div>

      {/* Vidéos liste */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/6">
          <h2 className="text-white font-semibold text-sm">
            Toutes les vidéos
            <span className="text-white/30 font-normal ml-2">({videos.length})</span>
          </h2>
        </div>

        <div className="divide-y divide-white/5">
          {videos.map((v, i) => (
            <div key={v.id} className="flex items-center gap-4 px-5 py-3 hover:bg-white/2 transition-colors">
              {/* Numéro */}
              <span className="text-white/20 text-xs w-5 text-center flex-shrink-0">{i + 1}</span>

              {/* Thumbnail */}
              <div className="relative flex-shrink-0 rounded-lg overflow-hidden" style={{ width: "96px", aspectRatio: "16/9" }}>
                <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover"
                  onError={e => { (e.target as any).src = "https://placehold.co/96x54/161616/444?text=IMG"; }} />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/50">
                  <Play size={14} className="text-white fill-white" />
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{v.title || "Sans titre"}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-white/30 text-xs">{v.place}</span>
                  <span className="text-white/20 text-xs">·</span>
                  <span className="text-white/30 text-xs">{v.duration}</span>
                  <span className="text-white/20 text-xs">·</span>
                  <span className="text-white/30 text-xs">{v.quality}</span>
                </div>
              </div>

              {/* Type badge */}
              {v.videoType && (
                <div className="flex-shrink-0">
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold"
                    style={v.videoType === "drone4k"
                      ? { background: "rgba(251,146,60,0.12)", color: "#fb923c", border: "1px solid rgba(251,146,60,0.25)" }
                      : { background: "rgba(56,184,232,0.12)", color: "#38b8e8", border: "1px solid rgba(56,184,232,0.25)" }}>
                    {v.videoType === "drone4k" ? "🚁 Drone 4K" : "🌐 360°"}
                  </span>
                </div>
              )}

              {/* YouTube badge */}
              <div className="flex-shrink-0">
                {v.youtubeId ? (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold text-white"
                    style={{ background: "#FF0000" }}>
                    <Youtube size={9} fill="currentColor" stroke="none" /> Configuré
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold"
                    style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.25)" }}>
                    Sans YouTube
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button onClick={() => openEdit(v)}
                  className="p-1.5 rounded-lg text-white/30 hover:text-white transition-colors hover:bg-white/8">
                  <Edit2 size={13} />
                </button>
                <button onClick={() => remove(v.id)}
                  className="p-1.5 rounded-lg text-white/30 hover:text-red-400 transition-colors hover:bg-red-400/10">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}

          {videos.length === 0 && (
            <div className="py-16 text-center">
              <Play size={32} className="text-white/10 mx-auto mb-3" />
              <p className="text-white/25 text-sm">Aucune vidéo. Cliquez sur "Ajouter une vidéo".</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal édition */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          style={{ backdropFilter: "blur(10px)" }}>
          <div className="w-full max-w-lg rounded-2xl overflow-hidden" style={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.12)" }}>

            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
              <h3 className="text-white font-semibold text-sm">
                {editing.id ? "Modifier la vidéo" : "Ajouter une vidéo"}
              </h3>
              <button onClick={() => setEditing(null)} className="text-white/40 hover:text-white transition-colors">
                <X size={16} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-white/8">
              {(["infos", "article"] as VideoTab[]).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className="px-5 py-3 text-xs font-medium transition-colors relative"
                  style={{ color: activeTab === tab ? "white" : "rgba(255,255,255,0.35)" }}>
                  {tab === "infos" ? "Informations" : "Article"}
                  {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto" style={{ maxHeight: "68vh" }}>

            {activeTab === "infos" && (
            <div className="p-5 space-y-3">

              {/* Preview thumbnail */}
              {editing.thumbnail && (
                <div className="rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                  <img src={editing.thumbnail} alt="" className="w-full h-full object-cover"
                    onError={e => { (e.target as any).style.display = "none"; }} />
                </div>
              )}

              {/* Titre */}
              <div>
                <label className="text-white/40 text-xs mb-1 block">Titre *</label>
                <input value={editing.title}
                  onChange={e => setEditing(prev => prev ? { ...prev, title: e.target.value } : null)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                  style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
              </div>

              {/* Lieu + carte */}
              <div>
                <label className="text-white/40 text-xs mb-1 block">Lieu (Ville, Pays)</label>
                <input value={editing.place} placeholder="Ex: Marrakech, Maroc"
                  onChange={e => setEditing(prev => prev ? { ...prev, place: e.target.value } : null)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                  style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
              </div>

              {/* CoordPicker — juste après le lieu */}
              <CoordPicker
                coords={editing.coords}
                onChange={c => setEditing(prev => prev ? { ...prev, coords: c } : null)}
              />

              {/* Durée + Qualité */}
              {([
                ["duration", "Durée (ex: 4:32)"],
                ["quality",  "Qualité (ex: 4K 360°)"],
              ] as [keyof VideoEntry, string][]).map(([field, label]) => (
                <div key={field}>
                  <label className="text-white/40 text-xs mb-1 block">{label}</label>
                  <input
                    value={(editing as any)[field]}
                    onChange={e => setEditing(prev => prev ? { ...prev, [field]: e.target.value } : null)}
                    className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                    style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }}
                  />
                </div>
              ))}

              {/* Année */}
              <div>
                <label className="text-white/40 text-xs mb-1 block">Année</label>
                <input type="number" min={2000} max={2099}
                  value={editing.year ?? ""}
                  onChange={e => setEditing(prev => prev ? { ...prev, year: e.target.value ? +e.target.value : undefined } : null)}
                  placeholder={String(new Date().getFullYear())}
                  className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                  style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }}
                />
              </div>

              {/* Type de vidéo */}
              <div>
                <label className="text-white/40 text-xs mb-2 block">Type de vidéo</label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["drone4k", "🚁 Drone 4K",  "Prise de vue aérienne haute résolution"],
                    ["360",     "🌐 360°",       "Vidéo équirectangulaire immersive"],
                  ] as [VideoType, string, string][]).map(([val, label, desc]) => (
                    <button key={val} type="button"
                      onClick={() => setEditing(prev => prev ? { ...prev, videoType: val } : null)}
                      className="flex flex-col items-start px-4 py-3 rounded-xl text-left transition-all"
                      style={{
                        background: editing.videoType === val ? (val === "drone4k" ? "rgba(251,146,60,0.12)" : "rgba(56,184,232,0.12)") : "rgba(255,255,255,0.04)",
                        border: `1.5px solid ${editing.videoType === val ? (val === "drone4k" ? "rgba(251,146,60,0.5)" : "rgba(56,184,232,0.5)") : "rgba(255,255,255,0.08)"}`,
                      }}>
                      <span className="text-sm font-semibold mb-0.5"
                        style={{ color: editing.videoType === val ? (val === "drone4k" ? "#fb923c" : "#38b8e8") : "rgba(255,255,255,0.6)" }}>
                        {label}
                      </span>
                      <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>{desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* YouTube ID */}
              <div>
                <label className="text-white/40 text-xs mb-1 block">YouTube ID</label>
                <div className="relative">
                  <Youtube size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-red-400" />
                  <input
                    value={editing.youtubeId}
                    onChange={e => setEditing(prev => prev ? { ...prev, youtubeId: e.target.value } : null)}
                    placeholder="ex: dQw4w9WgXcQ"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm text-white outline-none"
                    style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }}
                  />
                </div>
                <p className="text-white/20 text-[10px] mt-1">L'ID se trouve dans l'URL YouTube après "?v=" ou "youtu.be/"</p>
              </div>

              {/* Thumbnail — URL ou Upload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-white/40 text-xs">Miniature *</label>
                  <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
                    <button
                      onClick={() => setThumbMode("url")}
                      className="flex items-center gap-1 px-2.5 py-1 text-[11px] transition-colors"
                      style={{ background: thumbMode === "url" ? "rgba(255,255,255,0.12)" : "transparent", color: thumbMode === "url" ? "white" : "rgba(255,255,255,0.35)" }}>
                      <Link2 size={10} /> URL
                    </button>
                    <button
                      onClick={() => setThumbMode("upload")}
                      className="flex items-center gap-1 px-2.5 py-1 text-[11px] transition-colors"
                      style={{ background: thumbMode === "upload" ? "rgba(255,255,255,0.12)" : "transparent", color: thumbMode === "upload" ? "white" : "rgba(255,255,255,0.35)" }}>
                      <Upload size={10} /> Fichier
                    </button>
                  </div>
                </div>

                {thumbMode === "url" ? (
                  <input
                    value={editing.thumbnail.startsWith("data:") ? "" : editing.thumbnail}
                    onChange={e => setEditing(prev => prev ? { ...prev, thumbnail: e.target.value } : null)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                    style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }}
                  />
                ) : (
                  <div>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                    <button
                      onClick={() => fileRef.current?.click()}
                      className="w-full py-6 rounded-xl flex flex-col items-center justify-center gap-2 transition-colors"
                      style={{ background: "#0f0f0f", border: "2px dashed rgba(255,255,255,0.12)" }}>
                      {uploading ? (
                        <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                      ) : (
                        <>
                          <Upload size={20} style={{ color: "rgba(255,255,255,0.3)" }} />
                          <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                            {editing.thumbnail.startsWith("data:") ? "Image chargée — cliquer pour changer" : "Cliquer pour choisir une image"}
                          </span>
                          <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.15)" }}>JPG, PNG, WEBP — max recommandé 2 Mo</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {editing.thumbnail && (
                  <div className="flex items-center justify-between mt-1.5 px-1">
                    <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.2)" }}>
                      {editing.thumbnail.startsWith("data:") ? "Image locale (base64)" : "URL externe"}
                    </span>
                    <button
                      onClick={() => setEditing(prev => prev ? { ...prev, thumbnail: "" } : null)}
                      className="text-[10px] hover:text-red-400 transition-colors"
                      style={{ color: "rgba(255,255,255,0.2)" }}>
                      Effacer
                    </button>
                  </div>
                )}
              </div>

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
                    L'article s'affiche sous la section "À propos" sur la page de la vidéo.
                  </p>

                  <div>
                    <label className="text-white/40 text-xs mb-1 block">Titre de l'article</label>
                    <input value={art.title}
                      onChange={e => setArt(a => ({ ...a, title: e.target.value }))}
                      placeholder="Ex: Histoire du lieu, contexte géographique…"
                      className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                      style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                  </div>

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

            <div className="flex gap-2 px-5 py-4 border-t border-white/8">
              <button onClick={saveVideo}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-85"
                style={{ background: "var(--primary)" }}>
                <Save size={13} /> Sauvegarder
              </button>
              <button onClick={() => setEditing(null)}
                className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white border border-white/10 transition-colors">
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
