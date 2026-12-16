import { CheckCircle2, X, Zap, ArrowRight, Mail } from "lucide-react";

const PLANS = [
  {
    name: "Starter",
    price: "350",
    period: "/ session",
    desc: "Idéal pour une première expérience ou un lieu unique.",
    highlight: false,
    features: [
      { label: "1 panorama 360° (8K)", ok: true },
      { label: "Retouche HDR basique", ok: true },
      { label: "Livraison en 72h", ok: true },
      { label: "Visionneuse web incluse", ok: true },
      { label: "Vidéo 360°", ok: false },
      { label: "Visite virtuelle interactive", ok: false },
      { label: "Support prioritaire", ok: false },
    ],
  },
  {
    name: "Pro",
    price: "890",
    period: "/ projet",
    desc: "Pour les professionnels avec plusieurs espaces à couvrir.",
    highlight: true,
    features: [
      { label: "Jusqu'à 10 panoramas 12K", ok: true },
      { label: "Retouche HDR avancée", ok: true },
      { label: "Livraison en 48h", ok: true },
      { label: "Visite virtuelle interactive", ok: true },
      { label: "1 vidéo 360° 4K (5 min)", ok: true },
      { label: "Intégration site web", ok: true },
      { label: "Support prioritaire", ok: false },
    ],
  },
  {
    name: "Enterprise",
    price: "Sur devis",
    period: "",
    desc: "Solutions complètes sur mesure pour grandes organisations.",
    highlight: false,
    features: [
      { label: "Panoramas illimités", ok: true },
      { label: "Vidéos 8K 360° illimitées", ok: true },
      { label: "Application VR dédiée", ok: true },
      { label: "Intégration Meta Quest / Vision Pro", ok: true },
      { label: "Formation équipe incluse", ok: true },
      { label: "Support 24/7 dédié", ok: true },
      { label: "SLA garanti", ok: true },
    ],
  },
];

const FAQ = [
  { q: "Quels sont les délais de livraison ?", a: "En général 48 à 72h selon le forfait choisi. Les projets Enterprise sont livrés selon un planning convenu ensemble." },
  { q: "Quels équipements utilisez-vous ?", a: "Nous utilisons des caméras 360° professionnelles de dernière génération (Insta360 Pro 2, Ricoh Theta Z1) et des drones certifiés pour les prises de vue aériennes." },
  { q: "Les panoramas sont-ils compatibles avec tous les casques VR ?", a: "Oui, tous nos livrables sont au format équirectangulaire standard, compatible Meta Quest, Apple Vision Pro, HTC Vive et Google Cardboard." },
  { q: "Proposez-vous des retouches après livraison ?", a: "2 allers-retours de retouche sont inclus dans chaque forfait. Des retouches supplémentaires sont disponibles à 50€/heure." },
];

export default function TarifsPage() {
  return (
    <main style={{ background: "var(--bg)", minHeight: "100vh", paddingTop: "88px" }}>

      {/* Hero */}
      <section className="py-20 px-5 text-center"
        style={{ background: "linear-gradient(135deg, var(--primary) 0%, #0d2560 100%)" }}>
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-5"
          style={{ background: "rgba(56,184,232,0.15)", color: "var(--alpine)", border: "1px solid rgba(56,184,232,0.25)" }}>
          <Zap size={12} /> Tarifs transparents
        </span>
        <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4" style={{ fontFamily: "var(--font-outfit)" }}>
          Nos Tarifs
        </h1>
        <p className="text-lg max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.65)" }}>
          Des formules claires, sans surprise. Choisissez le forfait adapté à votre projet.
        </p>
      </section>

      {/* Plans */}
      <section className="max-w-5xl mx-auto px-5 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map(({ name, price, period, desc, highlight, features }) => (
            <div key={name}
              className="relative rounded-2xl p-7 flex flex-col transition-all duration-300 hover:-translate-y-1"
              style={{
                background: highlight ? "var(--primary)" : "var(--surface)",
                border:     highlight ? "none" : "1px solid var(--border)",
                boxShadow:  highlight ? "0 12px 48px rgba(26,58,122,0.28)" : "0 2px 12px rgba(17,30,60,0.06)",
              }}>
              {highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[11px] font-bold text-white"
                  style={{ background: "var(--alpine)" }}>
                  Recommandé
                </div>
              )}
              <div className="mb-6">
                <p className="text-sm font-semibold mb-1" style={{ color: highlight ? "var(--alpine)" : "var(--text-3)" }}>{name}</p>
                <div className="flex items-end gap-1 mb-2">
                  {price === "Sur devis" ? (
                    <span className="text-3xl font-bold" style={{ color: highlight ? "white" : "var(--text)", fontFamily: "var(--font-outfit)" }}>Sur devis</span>
                  ) : (
                    <>
                      <span className="text-3xl font-bold" style={{ color: highlight ? "white" : "var(--text)", fontFamily: "var(--font-outfit)" }}>{price}€</span>
                      <span className="text-sm mb-1" style={{ color: highlight ? "rgba(255,255,255,0.5)" : "var(--text-4)" }}>{period}</span>
                    </>
                  )}
                </div>
                <p className="text-sm" style={{ color: highlight ? "rgba(255,255,255,0.65)" : "var(--text-3)" }}>{desc}</p>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {features.map(({ label, ok }) => (
                  <li key={label} className="flex items-center gap-2.5 text-sm"
                    style={{ color: ok ? (highlight ? "rgba(255,255,255,0.85)" : "var(--text-2)") : (highlight ? "rgba(255,255,255,0.3)" : "var(--text-4)") }}>
                    {ok
                      ? <CheckCircle2 size={14} style={{ color: highlight ? "var(--alpine)" : "var(--primary)", flexShrink: 0 }} />
                      : <X size={14} style={{ flexShrink: 0 }} />
                    }
                    {label}
                  </li>
                ))}
              </ul>

              <button
                className="w-full py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-85"
                style={{
                  background: highlight ? "white" : "var(--primary)",
                  color:      highlight ? "var(--primary)" : "white",
                }}>
                {price === "Sur devis" ? <><Mail size={14} /> Nous contacter</> : <>Choisir ce forfait <ArrowRight size={13} /></>}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-5" style={{ background: "var(--bg-panel)" }}>
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10" style={{ color: "var(--text)", fontFamily: "var(--font-outfit)" }}>
            Questions fréquentes
          </h2>
          <div className="space-y-4">
            {FAQ.map(({ q, a }) => (
              <div key={q} className="rounded-2xl p-6" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                <p className="font-semibold text-sm mb-2" style={{ color: "var(--text)" }}>{q}</p>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-3)" }}>{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
