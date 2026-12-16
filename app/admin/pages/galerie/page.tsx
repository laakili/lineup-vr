"use client";

import { useState, useEffect } from "react";
import { getPagesData, updatePageHero, updateAlbum, deleteAlbum, genId, type GalerieAlbum } from "@/lib/pageStore";
import { Plus, Trash2, Edit2, Save, X, ExternalLink } from "lucide-react";

const EMPTY: GalerieAlbum = { id: "", name: "", count: 0, cover: "", tag: "" };

export default function AdminGalerie() {
  const [hero, setHero]       = useState({ title: "", subtitle: "", badge: "" });
  const [albums, setAlbums]   = useState<GalerieAlbum[]>([]);
  const [editing, setEditing] = useState<GalerieAlbum | null>(null);
  const [heroEdit, setHeroEdit] = useState(false);
  const [saved, setSaved]     = useState(false);

  useEffect(() => {
    const d = getPagesData();
    setHero(d.galerie.hero);
    setAlbums(d.galerie.albums);
  }, []);

  const saveHero = () => { updatePageHero("galerie", hero); setHeroEdit(false); flash(); };

  const saveAlbum = () => {
    if (!editing) return;
    const album = editing.id ? editing : { ...editing, id: genId() };
    updateAlbum(album);
    setAlbums(prev => {
      const idx = prev.findIndex(a => a.id === album.id);
      return idx >= 0 ? prev.map(a => a.id === album.id ? album : a) : [...prev, album];
    });
    setEditing(null);
    flash();
  };

  const remove = (id: string) => { deleteAlbum(id); setAlbums(prev => prev.filter(a => a.id !== id)); };
  const flash  = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>Photogallery</h1>
          <p className="text-white/30 text-sm mt-0.5">Gérer les albums et collections</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-emerald-400 text-xs font-medium">Sauvegardé ✓</span>}
          <a href="/galerie" target="_blank"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-white/40 hover:text-white border border-white/10 hover:border-white/25 transition-all">
            <ExternalLink size={12} /> Voir la page
          </a>
        </div>
      </div>

      {/* Hero */}
      <div className="rounded-2xl p-5 space-y-4" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between">
          <h2 className="text-white font-semibold text-sm">Section Hero</h2>
          <button onClick={() => setHeroEdit(!heroEdit)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-white/50 hover:text-white transition-colors"
            style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
            <Edit2 size={11} /> Modifier
          </button>
        </div>
        {heroEdit ? (
          <div className="space-y-3">
            {(["badge","title","subtitle"] as const).map(field => (
              <div key={field}>
                <label className="text-white/40 text-xs mb-1 block capitalize">{field}</label>
                <input value={hero[field]} onChange={e => setHero(h => ({ ...h, [field]: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                  style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
              </div>
            ))}
            <div className="flex gap-2 pt-1">
              <button onClick={saveHero} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white" style={{ background: "#c45c10" }}>
                <Save size={11} /> Sauvegarder
              </button>
              <button onClick={() => setHeroEdit(false)} className="px-4 py-2 rounded-xl text-xs text-white/40 hover:text-white border border-white/10">Annuler</button>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <p className="text-white/40 text-xs">Badge: <span className="text-white/60">{hero.badge}</span></p>
            <p className="text-white/40 text-xs">Titre: <span className="text-white/60">{hero.title}</span></p>
            <p className="text-white/40 text-xs">Sous-titre: <span className="text-white/60">{hero.subtitle}</span></p>
          </div>
        )}
      </div>

      {/* Albums list */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/6">
          <h2 className="text-white font-semibold text-sm">Albums ({albums.length})</h2>
          <button onClick={() => setEditing({ ...EMPTY })}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-black bg-white hover:bg-white/90 transition-colors">
            <Plus size={11} /> Ajouter
          </button>
        </div>
        <div className="divide-y divide-white/5">
          {albums.map(a => (
            <div key={a.id} className="flex items-center gap-4 px-5 py-3 hover:bg-white/3 transition-colors">
              <img src={a.cover} alt={a.name} className="w-14 h-10 rounded-lg object-cover flex-shrink-0"
                onError={e => { (e.target as any).src = "https://placehold.co/140x100/161616/444?text=IMG"; }} />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{a.name || "Sans nom"}</p>
                <p className="text-white/30 text-xs mt-0.5">{a.count} photos {a.tag && `· ${a.tag}`}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setEditing(a)} className="p-1.5 rounded-lg text-white/30 hover:text-white transition-colors hover:bg-white/8"><Edit2 size={13} /></button>
                <button onClick={() => remove(a.id)} className="p-1.5 rounded-lg text-white/30 hover:text-red-400 transition-colors hover:bg-red-400/10"><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {albums.length === 0 && <div className="px-5 py-8 text-center text-white/25 text-sm">Aucun album.</div>}
        </div>
      </div>

      {/* Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" style={{ backdropFilter: "blur(8px)" }}>
          <div className="w-full max-w-md rounded-2xl overflow-hidden" style={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
              <h3 className="text-white font-semibold text-sm">{editing.id ? "Modifier l'album" : "Ajouter un album"}</h3>
              <button onClick={() => setEditing(null)} className="text-white/40 hover:text-white"><X size={16} /></button>
            </div>
            <div className="p-5 space-y-3">
              {([["name","Nom de l'album"],["tag","Badge (ex: Nouveau, Populaire)"],["cover","URL de couverture"]] as [keyof GalerieAlbum, string][]).map(([f,l]) => (
                <div key={f}>
                  <label className="text-white/40 text-xs mb-1 block">{l}</label>
                  <input value={(editing as any)[f]} onChange={e => setEditing(a => a ? { ...a, [f]: e.target.value } : null)}
                    className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                    style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                </div>
              ))}
              <div>
                <label className="text-white/40 text-xs mb-1 block">Nombre de photos</label>
                <input type="number" value={editing.count} onChange={e => setEditing(a => a ? { ...a, count: Number(e.target.value) } : null)}
                  className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                  style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
              </div>
            </div>
            <div className="flex gap-2 px-5 py-4 border-t border-white/8">
              <button onClick={saveAlbum} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: "#c45c10" }}>
                <Save size={13} /> Sauvegarder
              </button>
              <button onClick={() => setEditing(null)} className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white border border-white/10">Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
