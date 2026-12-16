"use client";
import { useState, useEffect, useRef } from "react";
import {
  getHeroSlides, addHeroSlide, updateHeroSlide,
  deleteHeroSlide, reorderHeroSlides, resetHeroToDefault,
} from "@/lib/heroStore";
import { compressImage } from "@/lib/imageUtils";
import type { HeroSlide } from "@/lib/heroData";
import {
  Plus, Trash2, Edit2, ChevronUp, ChevronDown,
  Eye, EyeOff, X, Check, AlertCircle, RotateCcw,
  Upload, Link2, Image as ImageIcon, Loader2,
} from "lucide-react";

const CONTINENTS = ["Afrique", "Europe", "Asie", "Amériques", "Océanie", "Antarctique"];

const EMPTY: FormState = {
  title: "", subtitle: "", location: "", country: "",
  continent: "Europe", thumbnail: "", active: true,
  inputMode: "upload",
};

interface FormState {
  title:     string;
  subtitle:  string;
  location:  string;
  country:   string;
  continent: string;
  thumbnail: string;
  active:    boolean;
  inputMode: "upload" | "url";
}

export default function AdminHeroPage() {
  const [slides,    setSlides]    = useState<HeroSlide[]>([]);
  const [modal,     setModal]     = useState<"add" | "edit" | null>(null);
  const [editId,    setEditId]    = useState<string | null>(null);
  const [form,      setForm]      = useState<FormState>({ ...EMPTY });
  const [errors,    setErrors]    = useState<Record<string, string>>({});
  const [toDelete,  setToDelete]  = useState<string | null>(null);
  const [saved,     setSaved]     = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [dragging,  setDragging]  = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadInfo, setUploadInfo] = useState<{ name: string; sizeKb: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const reload = () =>
    setSlides([...getHeroSlides()].sort((a, b) => a.order - b.order));

  useEffect(() => { reload(); }, []);

  const set = (k: keyof FormState, v: unknown) =>
    setForm(p => ({ ...p, [k]: v }));

  // ── Image upload handler ────────────────────────────────────────────────────
  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrors(e => ({ ...e, thumbnail: "Fichier non supporté (JPEG, PNG, WebP…)" }));
      return;
    }
    setUploading(true);
    setErrors(e => ({ ...e, thumbnail: "" }));
    try {
      const { dataUrl, sizeKb } = await compressImage(file);
      set("thumbnail", dataUrl);
      setUploadInfo({ name: file.name, sizeKb });
    } catch {
      setErrors(e => ({ ...e, thumbnail: "Échec de la compression de l'image" }));
    } finally {
      setUploading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  // ── Form validation ─────────────────────────────────────────────────────────
  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim())     e.title     = "Requis";
    if (!form.location.trim())  e.location  = "Requis";
    if (!form.country.trim())   e.country   = "Requis";
    if (!form.thumbnail.trim()) e.thumbnail = "Image requise";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Open modal ──────────────────────────────────────────────────────────────
  const openAdd = () => {
    setForm({ ...EMPTY });
    setErrors({});
    setUploadInfo(null);
    setEditId(null);
    setModal("add");
  };

  const openEdit = (slide: HeroSlide) => {
    setForm({
      title:     slide.title,
      subtitle:  slide.subtitle,
      location:  slide.location,
      country:   slide.country,
      continent: slide.continent,
      thumbnail: slide.thumbnail,
      active:    slide.active,
      inputMode: slide.thumbnail.startsWith("data:") ? "upload" : "url",
    });
    setErrors({});
    setUploadInfo(null);
    setEditId(slide.id);
    setModal("edit");
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = () => {
    if (!validate()) return;
    const { inputMode, ...data } = form;
    if (modal === "add") {
      addHeroSlide(data);
    } else if (modal === "edit" && editId) {
      updateHeroSlide(editId, data);
    }
    reload();
    setModal(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDelete = (id: string) => {
    deleteHeroSlide(id);
    reload();
    setToDelete(null);
  };

  const toggleActive = (slide: HeroSlide) => {
    updateHeroSlide(slide.id, { active: !slide.active });
    reload();
  };

  const handleReorder = (id: string, dir: "up" | "down") => {
    reorderHeroSlides(id, dir);
    reload();
  };

  const handleReset = () => {
    resetHeroToDefault();
    reload();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2500);
  };

  const activeCount = slides.filter(s => s.active).length;

  return (
    <div className="p-6 max-w-4xl">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>
            Hero Carousel
          </h1>
          <p className="text-white/30 text-sm mt-1">
            {activeCount} slide{activeCount > 1 ? "s" : ""} actif{activeCount > 1 ? "s" : ""} · {slides.length} au total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-white/40 hover:text-red-400 border border-white/8 hover:border-red-400/20 transition-all">
            <RotateCcw size={12} /> Réinitialiser
          </button>
          <button onClick={openAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors">
            <Plus size={14} /> Ajouter un slide
          </button>
        </div>
      </div>

      {/* ── Notices ────────────────────────────────────────────────────── */}
      {saved && (
        <div className="flex items-center gap-2 mb-5 px-4 py-3 rounded-xl text-sm text-emerald-400"
          style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.18)" }}>
          <Check size={14} /> Modifications enregistrées.
        </div>
      )}
      {resetDone && (
        <div className="flex items-center gap-2 mb-5 px-4 py-3 rounded-xl text-sm text-blue-400"
          style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.18)" }}>
          <Check size={14} /> Slides réinitialisés aux valeurs par défaut.
        </div>
      )}

      <div className="flex items-start gap-2 mb-6 px-4 py-3 rounded-xl text-xs text-white/35"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
        <AlertCircle size={13} className="flex-shrink-0 mt-0.5" />
        <span>
          Les slides actifs apparaissent en rotation automatique sur la page d'accueil.
          Les images uploadées sont compressées et stockées localement dans le navigateur.
        </span>
      </div>

      {/* ── Slides list ────────────────────────────────────────────────── */}
      <div className="space-y-2">
        {slides.map((slide, i) => (
          <div key={slide.id}
            className="flex items-center gap-4 p-3 rounded-2xl transition-all"
            style={{
              background: "#161616",
              border: `1px solid ${slide.active ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)"}`,
              opacity: slide.active ? 1 : 0.5,
            }}>

            {/* Reorder */}
            <div className="flex flex-col gap-0.5">
              <button onClick={() => handleReorder(slide.id, "up")} disabled={i === 0}
                className="p-1 rounded text-white/20 hover:text-white disabled:opacity-20 transition-colors">
                <ChevronUp size={13} />
              </button>
              <button onClick={() => handleReorder(slide.id, "down")} disabled={i === slides.length - 1}
                className="p-1 rounded text-white/20 hover:text-white disabled:opacity-20 transition-colors">
                <ChevronDown size={13} />
              </button>
            </div>

            {/* Order */}
            <div className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 text-[10px] font-bold"
              style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.3)" }}>
              {i + 1}
            </div>

            {/* Thumb */}
            <div className="w-20 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-white/5 flex items-center justify-center">
              {slide.thumbnail ? (
                <img src={slide.thumbnail} alt={slide.title} className="w-full h-full object-cover"
                  onError={e => { (e.target as HTMLImageElement).style.opacity = "0"; }} />
              ) : (
                <ImageIcon size={16} className="text-white/20" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-white text-sm font-semibold truncate">{slide.title}</span>
                {slide.active && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold text-emerald-400 flex-shrink-0"
                    style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}>
                    ACTIF
                  </span>
                )}
                {slide.thumbnail.startsWith("data:") && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold text-blue-400 flex-shrink-0"
                    style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.18)" }}>
                    UPLOADÉ
                  </span>
                )}
              </div>
              <div className="text-white/35 text-xs mt-0.5 truncate">
                {slide.location}, {slide.country} · {slide.continent}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <button onClick={() => toggleActive(slide)}
                className={`p-1.5 rounded-lg transition-all ${slide.active ? "text-emerald-400 hover:bg-emerald-400/10" : "text-white/25 hover:text-white hover:bg-white/8"}`}
                title={slide.active ? "Désactiver" : "Activer"}>
                {slide.active ? <Eye size={13} /> : <EyeOff size={13} />}
              </button>
              <button onClick={() => openEdit(slide)}
                className="p-1.5 rounded-lg text-white/25 hover:text-white hover:bg-white/8 transition-all">
                <Edit2 size={13} />
              </button>
              <button onClick={() => setToDelete(slide.id)}
                className="p-1.5 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-400/10 transition-all">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}

        {slides.length === 0 && (
          <div className="py-16 text-center text-white/20 text-sm rounded-2xl"
            style={{ border: "1px dashed rgba(255,255,255,0.08)" }}>
            Aucun slide — ajoutez votre premier slide hero.
          </div>
        )}
      </div>

      {/* ── Add / Edit modal ────────────────────────────────────────────── */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          style={{ backdropFilter: "blur(10px)" }}>
          <div className="w-full max-w-lg rounded-2xl overflow-hidden flex flex-col"
            style={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)", maxHeight: "90vh" }}>

            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 flex-shrink-0">
              <h2 className="text-white font-semibold text-base">
                {modal === "add" ? "Ajouter un slide" : "Modifier le slide"}
              </h2>
              <button onClick={() => setModal(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-white hover:bg-white/8 transition-all">
                <X size={15} />
              </button>
            </div>

            {/* Form body */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1">

              {/* ── Image input ── */}
              <div>
                <label className="block text-white/40 text-[11px] uppercase tracking-wide mb-2">
                  Image *
                </label>

                {/* Tab switcher */}
                <div className="flex items-center gap-1 p-1 rounded-xl mb-3"
                  style={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.07)" }}>
                  {(["upload", "url"] as const).map(mode => (
                    <button key={mode} onClick={() => set("inputMode", mode)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: form.inputMode === mode ? "rgba(255,255,255,0.1)" : "transparent",
                        color:      form.inputMode === mode ? "#fff" : "rgba(255,255,255,0.35)",
                      }}>
                      {mode === "upload" ? <><Upload size={11} /> Uploader un fichier</> : <><Link2 size={11} /> Utiliser une URL</>}
                    </button>
                  ))}
                </div>

                {/* Upload zone */}
                {form.inputMode === "upload" && (
                  <div>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />

                    {/* Drag & drop area */}
                    {!form.thumbnail && (
                      <div
                        onDragOver={e => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={onDrop}
                        onClick={() => fileRef.current?.click()}
                        className="cursor-pointer rounded-xl transition-all duration-200"
                        style={{
                          aspectRatio: "16/7",
                          border: `2px dashed ${dragging ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.12)"}`,
                          background: dragging ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
                          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12,
                        }}>
                        {uploading ? (
                          <>
                            <Loader2 size={28} className="text-white/30 animate-spin" />
                            <p className="text-white/35 text-sm">Compression en cours…</p>
                          </>
                        ) : (
                          <>
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                              style={{ background: "rgba(255,255,255,0.07)" }}>
                              <Upload size={20} className="text-white/50" />
                            </div>
                            <div className="text-center">
                              <p className="text-white/60 text-sm font-medium">
                                Glissez une image ici
                              </p>
                              <p className="text-white/25 text-xs mt-1">
                                ou <span className="text-white/50 underline">parcourir</span> · JPEG, PNG, WebP
                              </p>
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* Preview + replace */}
                    {form.thumbnail && !uploading && (
                      <div className="relative rounded-xl overflow-hidden" style={{ aspectRatio: "16/7" }}>
                        <img src={form.thumbnail} alt="Aperçu" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                          <button
                            onClick={() => fileRef.current?.click()}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors">
                            <Upload size={13} /> Changer l'image
                          </button>
                          <button
                            onClick={() => { set("thumbnail", ""); setUploadInfo(null); }}
                            className="p-2 rounded-xl text-white border border-white/25 hover:bg-white/10 transition-colors">
                            <X size={15} />
                          </button>
                        </div>
                        {uploadInfo && (
                          <div className="absolute bottom-2 right-2 px-2 py-1 rounded-lg text-[10px] text-white/60"
                            style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}>
                            {uploadInfo.name} · {uploadInfo.sizeKb} Ko
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* URL input */}
                {form.inputMode === "url" && (
                  <div className="space-y-3">
                    <input
                      value={form.thumbnail}
                      onChange={e => { set("thumbnail", e.target.value); setUploadInfo(null); }}
                      placeholder="https://images.unsplash.com/photo-…"
                      {...inp}
                    />
                    {form.thumbnail && !form.thumbnail.startsWith("data:") && (
                      <div className="w-full rounded-xl overflow-hidden" style={{ aspectRatio: "16/7" }}>
                        <img src={form.thumbnail} alt="Aperçu" className="w-full h-full object-cover"
                          onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                      </div>
                    )}
                  </div>
                )}

                {errors.thumbnail && (
                  <p className="mt-2 text-red-400 text-xs flex items-center gap-1">
                    <AlertCircle size={10} /> {errors.thumbnail}
                  </p>
                )}
              </div>

              {/* ── Text fields ── */}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Titre *" error={errors.title}>
                  <input value={form.title} onChange={e => set("title", e.target.value)}
                    placeholder="Alpes Suisses" {...inp} />
                </Field>
                <Field label="Sous-titre">
                  <input value={form.subtitle} onChange={e => set("subtitle", e.target.value)}
                    placeholder="Vue depuis le sommet" {...inp} />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Localisation *" error={errors.location}>
                  <input value={form.location} onChange={e => set("location", e.target.value)}
                    placeholder="Grindelwald" {...inp} />
                </Field>
                <Field label="Pays *" error={errors.country}>
                  <input value={form.country} onChange={e => set("country", e.target.value)}
                    placeholder="Suisse" {...inp} />
                </Field>
              </div>

              <Field label="Continent">
                <select value={form.continent} onChange={e => set("continent", e.target.value)} {...inp}>
                  {CONTINENTS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={e => set("active", e.target.checked)}
                  className="w-4 h-4 rounded accent-white" />
                <span className="text-white/55 text-sm">Afficher dans le carousel (actif)</span>
              </label>
            </div>

            {/* Footer */}
            <div className="flex items-center gap-3 px-6 py-4 border-t border-white/8 flex-shrink-0">
              <button onClick={handleSubmit} disabled={uploading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-black bg-white hover:bg-white/90 disabled:opacity-40 transition-colors">
                <Check size={14} />
                {modal === "add" ? "Ajouter" : "Enregistrer"}
              </button>
              <button onClick={() => setModal(null)}
                className="px-5 py-2.5 rounded-xl text-sm text-white/40 border border-white/10 hover:bg-white/5 transition-colors">
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete confirmation ─────────────────────────────────────────── */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          style={{ backdropFilter: "blur(8px)" }}>
          <div className="w-full max-w-sm p-6 rounded-2xl"
            style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.1)" }}>
            <h3 className="text-white font-bold text-lg mb-2">Supprimer ce slide ?</h3>
            <p className="text-white/40 text-sm mb-6">
              «&nbsp;{slides.find(s => s.id === toDelete)?.title}&nbsp;» sera supprimé définitivement.
            </p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(toDelete)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-500 hover:bg-red-600 transition-colors">
                Supprimer
              </button>
              <button onClick={() => setToDelete(null)}
                className="flex-1 py-2.5 rounded-xl text-sm text-white/50 border border-white/12 hover:bg-white/5 transition-colors">
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inp = {
  className: "w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-all bg-[#1a1a1a] border border-white/8 focus:border-white/30",
};

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-white/40 text-[11px] uppercase tracking-wide mb-1.5">{label}</label>
      {children}
      {error && (
        <p className="mt-1 text-red-400 text-xs flex items-center gap-1">
          <AlertCircle size={10} /> {error}
        </p>
      )}
    </div>
  );
}
