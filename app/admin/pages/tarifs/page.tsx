"use client";

import { useState, useEffect } from "react";
import { getPagesData, updatePageHero, updateTarifPlan, deleteTarifPlan, genId, type TarifPlan } from "@/lib/pageStore";
import { Plus, Trash2, Edit2, Save, X, ExternalLink, Star } from "lucide-react";

const EMPTY: TarifPlan = { id: "", name: "", price: "", period: "/ projet", desc: "", highlight: false };

export default function AdminTarifs() {
  const [hero, setHero]       = useState({ title: "", subtitle: "", badge: "" });
  const [plans, setPlans]     = useState<TarifPlan[]>([]);
  const [editing, setEditing] = useState<TarifPlan | null>(null);
  const [heroEdit, setHeroEdit] = useState(false);
  const [saved, setSaved]     = useState(false);

  useEffect(() => {
    const d = getPagesData();
    setHero(d.tarifs.hero);
    setPlans(d.tarifs.plans);
  }, []);

  const saveHero = () => { updatePageHero("tarifs", hero); setHeroEdit(false); flash(); };

  const savePlan = () => {
    if (!editing) return;
    const plan = editing.id ? editing : { ...editing, id: genId() };
    updateTarifPlan(plan);
    setPlans(prev => {
      const idx = prev.findIndex(p => p.id === plan.id);
      return idx >= 0 ? prev.map(p => p.id === plan.id ? plan : p) : [...prev, plan];
    });
    setEditing(null);
    flash();
  };

  const remove = (id: string) => { deleteTarifPlan(id); setPlans(prev => prev.filter(p => p.id !== id)); };
  const flash  = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>Tarifs</h1>
          <p className="text-white/30 text-sm mt-0.5">Gérer les plans tarifaires</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-emerald-400 text-xs font-medium">Sauvegardé ✓</span>}
          <a href="/tarifs" target="_blank"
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
              <button onClick={saveHero} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white" style={{ background: "#1a5a6b" }}>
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

      {/* Plans */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/6">
          <h2 className="text-white font-semibold text-sm">Plans tarifaires ({plans.length})</h2>
          <button onClick={() => setEditing({ ...EMPTY })}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-black bg-white hover:bg-white/90 transition-colors">
            <Plus size={11} /> Ajouter
          </button>
        </div>
        <div className="divide-y divide-white/5">
          {plans.map(p => (
            <div key={p.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/3 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-white text-sm font-medium">{p.name || "Sans nom"}</p>
                  {p.highlight && <Star size={11} className="text-yellow-400" />}
                </div>
                <p className="text-white/30 text-xs mt-0.5">{p.desc}</p>
                <p className="text-white/60 text-xs font-bold mt-1">{p.price}{p.period ? ` ${p.period}` : ""}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setEditing(p)} className="p-1.5 rounded-lg text-white/30 hover:text-white transition-colors hover:bg-white/8"><Edit2 size={13} /></button>
                <button onClick={() => remove(p.id)} className="p-1.5 rounded-lg text-white/30 hover:text-red-400 transition-colors hover:bg-red-400/10"><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {plans.length === 0 && <div className="px-5 py-8 text-center text-white/25 text-sm">Aucun plan tarifaire.</div>}
        </div>
      </div>

      {/* Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" style={{ backdropFilter: "blur(8px)" }}>
          <div className="w-full max-w-md rounded-2xl overflow-hidden" style={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
              <h3 className="text-white font-semibold text-sm">{editing.id ? "Modifier" : "Ajouter"} un plan</h3>
              <button onClick={() => setEditing(null)} className="text-white/40 hover:text-white"><X size={16} /></button>
            </div>
            <div className="p-5 space-y-3">
              {([
                ["name","Nom du plan (ex: Pro)"],
                ["price","Prix (ex: 890 ou Sur devis)"],
                ["period","Période (ex: / projet)"],
              ] as [keyof TarifPlan, string][]).map(([f,l]) => (
                <div key={f}>
                  <label className="text-white/40 text-xs mb-1 block">{l}</label>
                  <input value={(editing as any)[f]} onChange={e => setEditing(p => p ? { ...p, [f]: e.target.value } : null)}
                    className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                    style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
                </div>
              ))}
              <div>
                <label className="text-white/40 text-xs mb-1 block">Description courte</label>
                <textarea value={editing.desc} onChange={e => setEditing(p => p ? { ...p, desc: e.target.value } : null)} rows={2}
                  className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none resize-none"
                  style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)" }} />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={editing.highlight} onChange={e => setEditing(p => p ? { ...p, highlight: e.target.checked } : null)} className="w-4 h-4 rounded" />
                <span className="text-white/60 text-sm">Plan recommandé (mis en avant)</span>
              </label>
            </div>
            <div className="flex gap-2 px-5 py-4 border-t border-white/8">
              <button onClick={savePlan} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: "#1a5a6b" }}>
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
