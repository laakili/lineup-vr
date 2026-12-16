"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getPanorama, updatePanorama } from "@/lib/store";
import { ArrowLeft, Check, AlertCircle, Upload, MapPin, Tag, Image as ImageIcon } from "lucide-react";
import Link from "next/link";

const CATEGORIES = ["cities", "nature", "landmarks", "aerial", "underwater"];
const CONTINENTS = ["Afrique", "Europe", "Asie", "Amériques", "Océanie", "Antarctique"];

export default function ModifierPanoramaPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const router  = useRouter();
  const [form, setForm]     = useState<any>(null);
  const [errors, setErrors] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  useEffect(() => {
    const p = getPanorama(id);
    if (!p) { router.replace("/admin/panoramas"); return; }
    setForm({
      ...p,
      tags: p.tags.join(", "),
      lat:  String(p.coords.lat),
      lng:  String(p.coords.lng),
      views: String(p.views),
      year:  String(p.year),
    });
  }, [id, router]);

  if (!form) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-white/10 border-t-white rounded-full animate-spin" />
    </div>
  );

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  const validate = () => {
    const e: any = {};
    if (!form.title?.trim())       e.title       = "Requis";
    if (!form.location?.trim())    e.location    = "Requis";
    if (!form.country?.trim())     e.country     = "Requis";
    if (!form.thumbnail?.trim())   e.thumbnail   = "Requis";
    if (!form.description?.trim()) e.description = "Requis";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 500));
    updatePanorama(id, {
      title:       form.title,
      subtitle:    form.subtitle,
      location:    form.location,
      country:     form.country,
      continent:   form.continent,
      category:    form.category,
      thumbnail:   form.thumbnail,
      panoramaUrl: form.panoramaUrl || undefined,
      description: form.description,
      tags:        form.tags.split(",").map((t: string) => t.trim()).filter(Boolean),
      coords:      { lat: Number(form.lat), lng: Number(form.lng) },
      views:       Number(form.views) || 0,
      year:        Number(form.year)  || new Date().getFullYear(),
      featured:    Boolean(form.featured),
      new:         Boolean(form.new),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => router.push("/admin/panoramas"), 1200);
  };

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/panoramas"
          className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/8 transition-all">
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>
            Modifier le panorama
          </h1>
          <p className="text-white/30 text-sm truncate max-w-xs">{form.title}</p>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-2 mb-6 px-4 py-3 rounded-xl text-sm text-emerald-400"
          style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)" }}>
          <Check size={15} /> Modifications enregistrées — redirection…
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        <Section icon={ImageIcon} title="Informations principales">
          <Field label="Titre *" error={errors.title}>
            <input value={form.title} onChange={e => set("title", e.target.value)} placeholder="Titre" {...inp} />
          </Field>
          <Field label="Sous-titre">
            <input value={form.subtitle} onChange={e => set("subtitle", e.target.value)} placeholder="Sous-titre" {...inp} />
          </Field>
          <Field label="Description *" error={errors.description} full>
            <textarea value={form.description} onChange={e => set("description", e.target.value)}
              placeholder="Description…" rows={4} {...inp} className={`${inp.className} resize-none`} />
          </Field>
        </Section>

        <Section icon={MapPin} title="Localisation">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Lieu *" error={errors.location}>
              <input value={form.location} onChange={e => set("location", e.target.value)} placeholder="Lieu" {...inp} />
            </Field>
            <Field label="Pays *" error={errors.country}>
              <input value={form.country} onChange={e => set("country", e.target.value)} placeholder="Pays" {...inp} />
            </Field>
          </div>
          <Field label="Continent">
            <select value={form.continent} onChange={e => set("continent", e.target.value)} {...inp}>
              {CONTINENTS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Latitude"><input value={form.lat} onChange={e => set("lat", e.target.value)} type="number" step="any" placeholder="Lat" {...inp} /></Field>
            <Field label="Longitude"><input value={form.lng} onChange={e => set("lng", e.target.value)} type="number" step="any" placeholder="Lng" {...inp} /></Field>
          </div>
        </Section>

        <Section icon={Upload} title="Médias">
          <Field label="URL miniature *" error={errors.thumbnail}>
            <input value={form.thumbnail} onChange={e => set("thumbnail", e.target.value)} placeholder="https://..." {...inp} />
          </Field>
          {form.thumbnail && (
            <div className="rounded-xl overflow-hidden" style={{ aspectRatio: "16/9", maxWidth: 280 }}>
              <img src={form.thumbnail} alt="Aperçu" className="w-full h-full object-cover"
                onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
          )}
          <Field label="URL panorama 360°">
            <input value={form.panoramaUrl || ""} onChange={e => set("panoramaUrl", e.target.value)} placeholder="/panoramas/vue-360.jpg" {...inp} />
          </Field>
        </Section>

        <Section icon={Tag} title="Classification">
          <Field label="Catégorie">
            <select value={form.category} onChange={e => set("category", e.target.value)} {...inp}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Tags (séparés par virgules)">
            <input value={form.tags} onChange={e => set("tags", e.target.value)} placeholder="UNESCO, Médina…" {...inp} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Vues"><input value={form.views} onChange={e => set("views", e.target.value)} type="number" min="0" {...inp} /></Field>
            <Field label="Année"><input value={form.year} onChange={e => set("year", e.target.value)} type="number" min="2000" max="2030" {...inp} /></Field>
          </div>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={!!form.featured} onChange={e => set("featured", e.target.checked)} className="w-4 h-4 rounded accent-white" />
              <span className="text-white/60 text-sm">En vedette</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={!!form.new} onChange={e => set("new", e.target.checked)} className="w-4 h-4 rounded accent-white" />
              <span className="text-white/60 text-sm">Nouveau</span>
            </label>
          </div>
        </Section>

        {Object.keys(errors).length > 0 && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-red-400"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <AlertCircle size={14} /> Corrige les erreurs avant de continuer.
          </div>
        )}

        <div className="flex items-center gap-3 pt-2 pb-8">
          <button type="submit" disabled={saving || saved}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors disabled:opacity-60">
            {saving ? <><span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" /> Enregistrement…</> :
             saved   ? <><Check size={14} /> Enregistré !</> : "Enregistrer les modifications"}
          </button>
          <Link href="/admin/panoramas"
            className="px-6 py-3 rounded-xl text-sm text-white/40 hover:text-white border border-white/10 hover:border-white/25 transition-all">
            Annuler
          </Link>
        </div>
      </form>
    </div>
  );
}

const inp = { className: "w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-all bg-[#1a1a1a] border border-white/8 focus:border-white/30" };

function Section({ icon: Icon, title, children }: any) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-white/6">
        <Icon size={14} className="text-white/40" />
        <h2 className="text-white font-semibold text-sm">{title}</h2>
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, error, full, children }: any) {
  return (
    <div className={full ? "col-span-2" : ""}>
      <label className="block text-white/40 text-xs uppercase tracking-wide mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1 text-red-400 text-xs flex items-center gap-1"><AlertCircle size={10} />{error}</p>}
    </div>
  );
}
