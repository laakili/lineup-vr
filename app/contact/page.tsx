"use client";

import { useState } from "react";
import { Mail, MapPin, Send, CheckCircle } from "lucide-react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-ink pt-16">
      <div className="py-14 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-5">
          <p className="text-white/35 text-xs uppercase tracking-widest mb-2">Nous contacter</p>
          <h1 className="text-5xl font-bold text-white" style={{ fontFamily: "var(--font-outfit)" }}>Contact</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-5 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Left — info */}
          <div className="space-y-8">
            <div>
              <h2 className="text-white text-2xl font-bold mb-3" style={{ fontFamily: "var(--font-outfit)" }}>
                Parlons de votre projet
              </h2>
              <p className="text-white/50 leading-relaxed">
                Vous souhaitez collaborer, suggérer un lieu, ou simplement en savoir plus sur LineUp_VR ? Nous sommes à votre écoute.
              </p>
            </div>

            {[
              { icon: Mail,    label: "Email",       value: "hello@lineup-vr.com" },
              { icon: MapPin,  label: "Basé à",      value: "Maroc — Casablanca" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <Icon size={16} className="text-white/50" />
                </div>
                <div>
                  <div className="text-white/35 text-xs uppercase tracking-wide">{label}</div>
                  <div className="text-white text-sm font-medium mt-0.5">{value}</div>
                </div>
              </div>
            ))}

            <div className="p-5 rounded-2xl" style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="text-white/50 text-sm font-semibold mb-2">Vous êtes…</div>
              <div className="space-y-2 text-white/40 text-sm">
                {["Un photographe 360° souhaitant collaborer", "Un office de tourisme ou destination", "Un média ou journaliste", "Un particulier passionné de voyage"].map(s => (
                  <div key={s} className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-white/25" />
                    {s}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right — form */}
          <div>
            {sent ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <CheckCircle size={48} className="text-emerald-400 mb-4" />
                <h3 className="text-white text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-outfit)" }}>Message envoyé !</h3>
                <p className="text-white/45">Nous vous répondrons dans les plus brefs délais.</p>
                <button onClick={() => setSent(false)} className="mt-6 text-white/40 text-sm underline hover:text-white transition-colors">
                  Envoyer un autre message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {[
                  { key: "name",    label: "Nom complet",    type: "text",  placeholder: "Votre nom" },
                  { key: "email",   label: "Adresse email",  type: "email", placeholder: "vous@exemple.com" },
                  { key: "subject", label: "Sujet",          type: "text",  placeholder: "Objet de votre message" },
                ].map(({ key, label, type, placeholder }) => (
                  <div key={key}>
                    <label className="block text-white/45 text-xs uppercase tracking-wide mb-1.5">{label}</label>
                    <input
                      type={type}
                      required
                      value={(form as any)[key]}
                      onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                      placeholder={placeholder}
                      className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/25 outline-none transition-all"
                      style={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)" }}
                      onFocus={e => (e.target.style.borderColor = "rgba(255,255,255,0.25)")}
                      onBlur={e  => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-white/45 text-xs uppercase tracking-wide mb-1.5">Message</label>
                  <textarea
                    required rows={5}
                    value={form.message}
                    onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                    placeholder="Décrivez votre demande…"
                    className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/25 outline-none resize-none transition-all"
                    style={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)" }}
                    onFocus={e => (e.target.style.borderColor = "rgba(255,255,255,0.25)")}
                    onBlur={e  => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
                  />
                </div>
                <button type="submit"
                  className="w-full py-3.5 rounded-xl text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors flex items-center justify-center gap-2">
                  <Send size={14} /> Envoyer le message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
