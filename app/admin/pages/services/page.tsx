"use client";

import { useState, useEffect, useRef } from "react";
import {
  getServicesCategories,
  saveServicesCategories,
  genSvcId,
  ICON_PATHS,
  ICON_LABELS,
  type CategoryData,
  type ServiceItemData,
  type IconKey,
} from "@/lib/servicesData";
import { uploadToStorage } from "@/lib/supabase";
import {
  Plus, Trash2, Edit2, Save, X, ExternalLink,
  ChevronDown, ChevronRight, Upload, Link2,
} from "lucide-react";

/* ── Icon preview ─────────────────────────────────────────────────── */
function SvcIcon({ iconKey, size = 20 }: { iconKey: IconKey; size?: number }) {
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" width={size} height={size}>
      <path d={ICON_PATHS[iconKey]} />
    </svg>
  );
}

/* ── Empty templates ──────────────────────────────────────────────── */
const emptyItem = (): ServiceItemData => ({
  id: "",
  label: "",
  image: "",
  iconKey: "video",
  description: "",
  features: [""],
  youtubeId: "",
});

const emptyCategory = (): CategoryData => ({
  id: "",
  title: "",
  items: [],
});

/* ── Component ────────────────────────────────────────────────────── */
export default function AdminServicesPage() {
  const [cats, setCats]           = useState<CategoryData[]>([]);
  const [openCat, setOpenCat]     = useState<number | null>(null);
  const [saved, setSaved]         = useState(false);

  /* Modal states */
  const [editCat, setEditCat]     = useState<CategoryData & { _idx: number } | null>(null);
  const [editItem, setEditItem]   = useState<ServiceItemData & { _catIdx: number } | null>(null);
  const [imageMode, setImageMode] = useState<"url" | "upload">("url");
  const [uploading, setUploading] = useState(false);
  const imgFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setCats(getServicesCategories()); }, []);

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = ev => setEditItem(ei => ei ? { ...ei, image: ev.target?.result as string } : null);
    r.readAsDataURL(file);
  };

  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };

  const persist = (next: CategoryData[]) => {
    setCats(next);
    saveServicesCategories(next);
    flash();
  };

  /* ── Category CRUD ── */
  const openNewCat = () => setEditCat({ ...emptyCategory(), id: "", _idx: -1 });
  const openEditCat = (cat: CategoryData, idx: number) => setEditCat({ ...cat, _idx: idx });

  const saveCatModal = () => {
    if (!editCat) return;
    const id = editCat.id || genSvcId();
    const updated = { ...editCat, id };
    const next = [...cats];
    if (editCat._idx < 0) {
      next.push({ ...updated, items: [] });
    } else {
      next[editCat._idx] = { ...next[editCat._idx], title: updated.title };
    }
    persist(next);
    setEditCat(null);
  };

  const deleteCategory = (idx: number) => {
    if (!confirm("Supprimer cette catégorie et tous ses services ?")) return;
    persist(cats.filter((_, i) => i !== idx));
  };

  /* ── Item CRUD ── */
  const openNewItem = (catIdx: number) => { setImageMode("url"); setEditItem({ ...emptyItem(), id: "", _catIdx: catIdx }); };
  const openEditItem = (item: ServiceItemData, catIdx: number) => { setImageMode("url"); setEditItem({ ...item, _catIdx: catIdx }); };

  const saveItemModal = async () => {
    if (!editItem) return;
    setUploading(true);
    try {
      const id = editItem.id || genSvcId();
      let imageUrl = editItem.image;
      if (imageUrl.startsWith("data:")) {
        imageUrl = await uploadToStorage(`services/thumbnails/${id}`, imageUrl);
      }
      const item: ServiceItemData = { ...editItem, id, image: imageUrl };
      const next = cats.map((c, i) => {
        if (i !== editItem._catIdx) return c;
        const exists = c.items.findIndex(s => s.id === id);
        const items = exists >= 0
          ? c.items.map(s => s.id === id ? item : s)
          : [...c.items, item];
        return { ...c, items };
      });
      persist(next);
      setEditItem(null);
    } catch (err) {
      alert("Erreur upload : " + (err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const deleteItem = (catIdx: number, itemId: string) => {
    persist(cats.map((c, i) => i !== catIdx ? c : { ...c, items: c.items.filter(s => s.id !== itemId) }));
  };

  /* ── Features helpers ── */
  const setFeature = (idx: number, val: string) => {
    if (!editItem) return;
    const features = [...editItem.features];
    features[idx] = val;
    setEditItem(ei => ei ? { ...ei, features } : null);
  };
  const addFeature    = () => setEditItem(ei => ei ? { ...ei, features: [...ei.features, ""] } : null);
  const removeFeature = (idx: number) => setEditItem(ei => ei ? { ...ei, features: ei.features.filter((_, i) => i !== idx) } : null);

  /* ── Render ── */
  return (
    <div className="p-6 space-y-6 max-w-5xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>Our Services</h1>
          <p className="text-white/30 text-sm mt-0.5">Gérer les catégories et prestations</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-emerald-400 text-xs font-medium animate-pulse">Sauvegardé ✓</span>}
          <a href="/services" target="_blank"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-white/40 hover:text-white border border-white/10 hover:border-white/25 transition-all">
            <ExternalLink size={12} /> Voir la page
          </a>
          <button onClick={openNewCat}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-black bg-white hover:bg-white/90 transition-colors">
            <Plus size={12} /> Ajouter une catégorie
          </button>
        </div>
      </div>

      {/* Categories */}
      {cats.length === 0 && (
        <div className="rounded-2xl px-6 py-10 text-center text-white/25 text-sm"
          style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
          Aucune catégorie. Cliquez « Ajouter une catégorie » pour commencer.
        </div>
      )}

      {cats.map((cat, catIdx) => {
        const isOpen = openCat === catIdx;
        return (
          <div key={cat.id} className="rounded-2xl overflow-hidden"
            style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>

            {/* Category header */}
            <div className="flex items-center gap-3 px-5 py-4 cursor-pointer hover:bg-white/3 transition-colors select-none"
              onClick={() => setOpenCat(isOpen ? null : catIdx)}>
              {isOpen
                ? <ChevronDown size={14} className="text-white/40 flex-shrink-0" />
                : <ChevronRight size={14} className="text-white/40 flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm">{cat.title || "Sans titre"}</p>
                <p className="text-white/30 text-xs mt-0.5">{cat.items.length} service{cat.items.length !== 1 ? "s" : ""}</p>
              </div>
              <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                <button onClick={() => openNewItem(catIdx)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-white/50 hover:text-white border border-white/10 hover:border-white/25 transition-all">
                  <Plus size={11} /> Service
                </button>
                <button onClick={() => openEditCat(cat, catIdx)}
                  className="p-1.5 rounded-lg text-white/30 hover:text-white transition-colors hover:bg-white/8">
                  <Edit2 size={13} />
                </button>
                <button onClick={() => deleteCategory(catIdx)}
                  className="p-1.5 rounded-lg text-white/30 hover:text-red-400 transition-colors hover:bg-red-400/10">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {/* Items list */}
            {isOpen && (
              <div className="border-t border-white/6 divide-y divide-white/5">
                {cat.items.length === 0 && (
                  <div className="px-5 py-6 text-center text-white/25 text-xs">
                    Aucun service dans cette catégorie.
                  </div>
                )}
                {cat.items.map(item => (
                  <div key={item.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/3 transition-colors">
                    {/* Icon preview */}
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(255,255,255,0.06)" }}>
                      <div className="text-white/60">
                        <SvcIcon iconKey={item.iconKey} size={18} />
                      </div>
                    </div>

                    {/* Thumbnail */}
                    {item.image && (
                      <img src={item.image} alt={item.label}
                        className="w-14 h-10 rounded-lg object-cover flex-shrink-0"
                        style={{ border: "1px solid rgba(255,255,255,0.1)" }} />
                    )}

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{item.label || "Sans titre"}</p>
                      <p className="text-white/30 text-xs mt-0.5 truncate">{item.description}</p>
                      <div className="flex items-center gap-3 mt-1">
                        {item.youtubeId && (
                          <span className="text-[10px] text-white/40 font-mono">▶ {item.youtubeId}</span>
                        )}
                        <span className="text-[10px] text-white/30">{item.features.filter(Boolean).length} features</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button onClick={() => openEditItem(item, catIdx)}
                        className="p-1.5 rounded-lg text-white/30 hover:text-white transition-colors hover:bg-white/8">
                        <Edit2 size={13} />
                      </button>
                      <button onClick={() => deleteItem(catIdx, item.id)}
                        className="p-1.5 rounded-lg text-white/30 hover:text-red-400 transition-colors hover:bg-red-400/10">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Add service shortcut */}
                <div className="px-5 py-3">
                  <button onClick={() => openNewItem(catIdx)}
                    className="flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors">
                    <Plus size={12} /> Ajouter un service
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* ── Category Modal ── */}
      {editCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          style={{ backdropFilter: "blur(8px)" }}>
          <div className="w-full max-w-sm rounded-2xl overflow-hidden"
            style={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
              <h3 className="text-white font-semibold text-sm">
                {editCat._idx < 0 ? "Nouvelle catégorie" : "Modifier la catégorie"}
              </h3>
              <button onClick={() => setEditCat(null)} className="text-white/40 hover:text-white"><X size={16} /></button>
            </div>
            <div className="p-5">
              <label className="text-white/40 text-xs mb-1.5 block">Titre de la catégorie</label>
              <input
                value={editCat.title}
                onChange={e => setEditCat(c => c ? { ...c, title: e.target.value } : null)}
                placeholder="ex: Créations 360° & Vidéo :"
                className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
            </div>
            <div className="flex gap-2 px-5 py-4 border-t border-white/8">
              <button onClick={saveCatModal}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: "#1a6eb5" }}>
                <Save size={13} /> Sauvegarder
              </button>
              <button onClick={() => setEditCat(null)}
                className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white border border-white/10">
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Item Modal ── */}
      {editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          style={{ backdropFilter: "blur(8px)" }}>
          <div className="w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col"
            style={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)", maxHeight: "90vh" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 flex-shrink-0">
              <h3 className="text-white font-semibold text-sm">
                {editItem.id ? "Modifier le service" : "Nouveau service"}
              </h3>
              <button onClick={() => setEditItem(null)} className="text-white/40 hover:text-white"><X size={16} /></button>
            </div>

            <div className="overflow-y-auto flex-1 p-5 space-y-4">

              {/* Label */}
              <div>
                <label className="text-white/40 text-xs mb-1.5 block">Label (affiché sur la carte)</label>
                <input value={editItem.label}
                  onChange={e => setEditItem(ei => ei ? { ...ei, label: e.target.value } : null)}
                  placeholder="ex: 360° VIDEO"
                  className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                  style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
              </div>

              {/* Image */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-white/40 text-xs">Image miniature</label>
                  {/* URL / Upload toggle */}
                  <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
                    {(["url", "upload"] as const).map(m => (
                      <button key={m}
                        onClick={() => setImageMode(m)}
                        className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-medium transition-colors"
                        style={{
                          background: imageMode === m ? "rgba(255,255,255,0.12)" : "transparent",
                          color: imageMode === m ? "#fff" : "rgba(255,255,255,0.35)",
                        }}>
                        {m === "url" ? <><Link2 size={9} /> URL</> : <><Upload size={9} /> Upload</>}
                      </button>
                    ))}
                  </div>
                </div>

                {imageMode === "url" ? (
                  <input value={editItem.image.startsWith("data:") ? "" : editItem.image}
                    onChange={e => setEditItem(ei => ei ? { ...ei, image: e.target.value } : null)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                    style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                ) : (
                  <>
                    <input ref={imgFileRef} type="file" accept="image/*" className="hidden" onChange={handleImageFile} />
                    <button onClick={() => imgFileRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm text-white/50 hover:text-white transition-colors"
                      style={{ background: "#0f0f0f", border: "1.5px dashed rgba(255,255,255,0.15)" }}>
                      <Upload size={14} />
                      {editItem.image.startsWith("data:") ? "Fichier sélectionné — cliquez pour changer" : "Choisir un fichier image"}
                    </button>
                  </>
                )}

                {/* Preview */}
                {editItem.image && (
                  <div className="mt-2 relative">
                    <img src={editItem.image} alt="preview"
                      className="h-24 w-full object-cover rounded-xl"
                      style={{ border: "1px solid rgba(255,255,255,0.1)" }} />
                    {editItem.image.startsWith("data:") && (
                      <span className="absolute bottom-1.5 right-1.5 text-[9px] font-semibold px-1.5 py-0.5 rounded"
                        style={{ background: "rgba(26,110,181,0.85)", color: "#fff" }}>
                        Sera uploadé
                      </span>
                    )}
                    <button
                      onClick={() => setEditItem(ei => ei ? { ...ei, image: "" } : null)}
                      className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: "rgba(0,0,0,0.6)" }}>
                      <X size={10} className="text-white" />
                    </button>
                  </div>
                )}
              </div>

              {/* Icon */}
              <div>
                <label className="text-white/40 text-xs mb-1.5 block">Icône</label>
                <div className="grid grid-cols-4 gap-2">
                  {(Object.keys(ICON_PATHS) as IconKey[]).map(key => (
                    <button key={key}
                      onClick={() => setEditItem(ei => ei ? { ...ei, iconKey: key } : null)}
                      className="flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-xl text-center transition-all"
                      style={{
                        background: editItem.iconKey === key ? "rgba(26,110,181,0.25)" : "rgba(255,255,255,0.04)",
                        border: editItem.iconKey === key ? "1.5px solid #1a6eb5" : "1px solid rgba(255,255,255,0.08)",
                      }}>
                      <div className="text-white/70">
                        <SvcIcon iconKey={key} size={18} />
                      </div>
                      <span className="text-[9px] text-white/40 leading-tight">{ICON_LABELS[key]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-white/40 text-xs mb-1.5 block">Description</label>
                <textarea value={editItem.description}
                  onChange={e => setEditItem(ei => ei ? { ...ei, description: e.target.value } : null)}
                  rows={3} placeholder="Description du service..."
                  className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none resize-none"
                  style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
              </div>

              {/* Features */}
              <div>
                <label className="text-white/40 text-xs mb-1.5 block">Points clés</label>
                <div className="space-y-2">
                  {editItem.features.map((f, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input value={f}
                        onChange={e => setFeature(i, e.target.value)}
                        placeholder={`Point ${i + 1}`}
                        className="flex-1 px-3 py-2 rounded-xl text-sm text-white outline-none"
                        style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                      <button onClick={() => removeFeature(i)}
                        className="p-1.5 rounded-lg text-white/30 hover:text-red-400 transition-colors hover:bg-red-400/10 flex-shrink-0">
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                  <button onClick={addFeature}
                    className="flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors mt-1">
                    <Plus size={12} /> Ajouter un point
                  </button>
                </div>
              </div>

              {/* YouTube URL or ID */}
              <div>
                <label className="text-white/40 text-xs mb-1.5 block">Vidéo YouTube — URL ou ID</label>
                <input
                  value={editItem.youtubeId}
                  onChange={e => {
                    const raw = e.target.value.trim();
                    const match = raw.match(
                      /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
                    );
                    setEditItem(ei => ei ? { ...ei, youtubeId: match ? match[1] : raw } : null);
                  }}
                  placeholder="https://youtube.com/watch?v=… ou ZG4vvVI5LpE"
                  className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                  style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                {editItem.youtubeId && !editItem.youtubeId.startsWith("http") && (
                  <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl"
                    style={{ background: "rgba(26,110,181,0.1)", border: "1px solid rgba(26,110,181,0.2)" }}>
                    <span className="text-[10px] text-white/40">ID extrait :</span>
                    <span className="text-[11px] font-mono font-semibold" style={{ color: "#38b8e8" }}>{editItem.youtubeId}</span>
                    <a href={`https://www.youtube.com/watch?v=${editItem.youtubeId}`} target="_blank" rel="noreferrer"
                      className="ml-auto text-[10px] text-white/30 hover:text-white transition-colors">
                      <ExternalLink size={11} />
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2 px-5 py-4 border-t border-white/8 flex-shrink-0">
              <button onClick={saveItemModal} disabled={uploading}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
                style={{ background: "#1a6eb5" }}>
                {uploading
                  ? <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Upload…</>
                  : <><Save size={13} /> Sauvegarder</>}
              </button>
              <button onClick={() => { setEditItem(null); setImageMode("url"); }} disabled={uploading}
                className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white border border-white/10 disabled:opacity-40">
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
