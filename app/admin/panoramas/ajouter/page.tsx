"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addPanorama } from "@/lib/store";
import { ArrowLeft, Upload, Check, AlertCircle, Globe, MapPin, Image as ImageIcon, Tag } from "lucide-react";
import Link from "next/link";

const CATEGORIES = ["cities", "nature", "landmarks", "aerial", "underwater"];
const CONTINENTS = ["Afrique", "Europe", "Asie", "Amériques", "Océanie", "Antarctique"];

const EMPTY = {
  title: "", subtitle: "", location: "", country: "", continent: "Afrique",
  category: "cities", thumbnail: "", panoramaUrl: "", description: "",
  tags: "", lat: "", lng: "", views: "0", year: String(new Date().getFullYear()),
  featured: false, new: true,
};

type Field = typeof EMPTY;

export default function AjouterPanoramaPage() {
  const router = useRouter();
  const [form, setForm]     = useState<Field>(EMPTY);
  const [errors, setErrors] = useState<Partial<Field>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  const set = (k: keyof Field, v: string | boolean) =>
    setForm(p => ({ ...p, [k]: v }));

  const validate = (): boolean => {
    const e: Partial<Field> = {};
    if (!form.title.trim())       e.title       = "Titre requis";
    if (!form.location.trim())    e.location    = "Lieu requis";
    if (!form.country.trim())     e.country     = "Pays requis";
    if (!form.thumbnail.trim())   e.thumbnail   = "URL miniature requise";
    if (!form.description.trim()) e.description = "Description requise";
    if (!form.lat || isNaN(Number(form.lat))) e.lat = "Latitude invalide";
    if (!form.lng || isNaN(Number(form.lng))) e.lng = "Longitude invalide";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 500));
    addPanorama({
      title:       form.title,
      subtitle:    form.subtitle,
      location:    form.location,
      country:     form.country,
      continent:   form.continent,
      category:    form.category,
      thumbnail:   form.thumbnail,
      panoramaUrl: form.panoramaUrl || undefined,
      description: form.description,
      tags:        form.tags.split(",").map(t => t.trim()).filter(Boolean),
      coords:      { lat: Number(form.lat), lng: Number(form.lng) },
      views:       Number(form.views) || 0,
      year:        Number(form.year)  || new Date().getFullYear(),
      featured:    form.featured as boolean,
      new:         form.new     as boolean,
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => router.push("/admin/panoramas"), 1200);
  };

  return (
    <div className="p-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/panoramas"
          className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/8 transition-all">
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>
            Ajouter un panorama
          </h1>
          <p className="text-white/30 text-sm">Remplis les informations de la nouvelle vue 360°</p>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-2 mb-6 px-4 py-3 rounded-xl text-sm text-emerald-400"
          style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)" }}>
          <Check size={15} /> Panorama ajouté avec succès — redirection…
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Section — Infos principales */}
        <Section icon={ImageIcon} title="Informations principales">
          <Field label="Titre *" error={errors.title}>
            <input value={form.title} onChange={e => set("title", e.target.value)}
              placeholder="Ex : Médina de Fès" {...inputProps} />
          </Field>
          <Field label="Sous-titre">
            <input value={form.subtitle} onChange={e => set("subtitle", e.target.value)}
              placeholder="Ex : Bab Boujloud — La Porte Bleue" {...inputProps} />
          </Field>
          <Field label="Description *" error={errors.description} full>
            <textarea value={form.description} onChange={e => set("description", e.target.value)}
              placeholder="Décrivez ce lieu en quelques phrases…"
              rows={4} {...inputProps} className={`${inputProps.className} resize-none`} />
          </Field>
        </Section>

        {/* Section — Localisation */}
        <Section icon={MapPin} title="Localisation">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Ville / Lieu *" error={errors.location}>
              <input value={form.location} onChange={e => set("location", e.target.value)}
                placeholder="Ex : Fès" {...inputProps} />
            </Field>
            <Field label="Pays *" error={errors.country}>
              <input value={form.country} onChange={e => set("country", e.target.value)}
                placeholder="Ex : Maroc" {...inputProps} />
            </Field>
          </div>
          <Field label="Continent">
            <select value={form.continent} onChange={e => set("continent", e.target.value)} {...inputProps}>
              {CONTINENTS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Latitude *" error={errors.lat}>
              <input value={form.lat} onChange={e => set("lat", e.target.value)}
                placeholder="Ex : 34.0647" type="number" step="any" {...inputProps} />
            </Field>
            <Field label="Longitude *" error={errors.lng}>
              <input value={form.lng} onChange={e => set("lng", e.target.value)}
                placeholder="Ex : -4.9731" type="number" step="any" {...inputProps} />
            </Field>
          </div>
        </Section>

        {/* Section — Médias */}
        <Section icon={Upload} title="Médias">
          <Field label="URL miniature (JPEG/WebP) *" error={errors.thumbnail}>
            <input value={form.thumbnail} onChange={e => set("thumbnail", e.target.value)}
              placeholder="https://... ou /images/ma-photo.jpg" {...inputProps} />
          </Field>
          {form.thumbnail && (
            <div className="rounded-xl overflow-hidden" style={{ aspectRatio: "16/9", maxWidth: 320 }}>
              <img src={form.thumbnail} alt="Aperçu" className="w-full h-full object-cover"
                onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
          )}
          <Field label="URL panorama 360° équirectangulaire (optionnel)">
            <input value={form.panoramaUrl} onChange={e => set("panoramaUrl", e.target.value)}
              placeholder="https://... ou /panoramas/ma-vue-360.jpg" {...inputProps} />
          </Field>
          <p className="text-white/25 text-xs">
            Si vide, la miniature est utilisée comme fallback dans le viewer.
          </p>
        </Section>

        {/* Section — Classification */}
        <Section icon={Tag} title="Classification">
          <Field label="Catégorie">
            <select value={form.category} onChange={e => set("category", e.target.value)} {...inputProps}>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c === "cities" ? "Villes" : c === "nature" ? "Nature" : c === "landmarks" ? "Monuments" : c === "aerial" ? "Aérien" : "Sous-marin"}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Tags (séparés par des virgules)">
            <input value={form.tags} onChange={e => set("tags", e.target.value)}
              placeholder="Ex : UNESCO, Médina, Histoire" {...inputProps} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Nombre de vues">
              <input value={form.views} onChange={e => set("views", e.target.value)}
                type="number" min="0" placeholder="0" {...inputProps} />
            </Field>
            <Field label="Année">
              <input value={form.year} onChange={e => set("year", e.target.value)}
                type="number" min="2000" max="2030" placeholder={String(new Date().getFullYear())} {...inputProps} />
            </Field>
          </div>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={form.featured as boolean}
                onChange={e => set("featured", e.target.checked)}
                className="w-4 h-4 rounded accent-white" />
              <span className="text-white/60 text-sm">En vedette (homepage)</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={form.new as boolean}
                onChange={e => set("new", e.target.checked)}
                className="w-4 h-4 rounded accent-white" />
              <span className="text-white/60 text-sm">Marquer comme nouveau</span>
            </label>
          </div>
        </Section>

        {/* Errors summary */}
        {Object.keys(errors).length > 0 && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-red-400"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <AlertCircle size={14} />
            Corrige les champs marqués en rouge avant de continuer.
          </div>
        )}

        {/* Submit */}
        <div className="flex items-center gap-3 pt-2 pb-8">
          <button type="submit" disabled={saving || saved}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors disabled:opacity-60">
            {saving ? <><span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" /> Enregistrement…</> :
             saved   ? <><Check size={14} /> Enregistré !</>  : "Ajouter le panorama"}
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

/* ── Helpers ── */
const inputProps = {
  className: "w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-all bg-[#1a1a1a] border border-white/8 focus:border-white/30",
};

function Section({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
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

function Field({ label, error, full, children }: { label: string; error?: string; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={full ? "col-span-2" : ""}>
      <label className="block text-white/40 text-xs uppercase tracking-wide mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1 text-red-400 text-xs flex items-center gap-1"><AlertCircle size={10} />{error}</p>}
    </div>
  );
}
