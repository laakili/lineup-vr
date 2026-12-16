import Link from "next/link";
import { Mail, Instagram, Youtube, Twitter } from "lucide-react";

const LINKS = {
  Explorer: [
    { label: "Tous les panoramas", href: "/destinations" },
    { label: "Villes",             href: "/destinations?cat=cities" },
    { label: "Nature",             href: "/destinations?cat=nature" },
    { label: "Monuments",          href: "/destinations?cat=landmarks" },
    { label: "Carte mondiale",     href: "/map" },
  ],
  Infos: [
    { label: "À propos",   href: "/a-propos" },
    { label: "Nouvelles",  href: "/nouvelles" },
    { label: "Contact",    href: "/contact" },
    { label: "VR & Tech",  href: "/a-propos#tech" },
  ],
};

export default function Footer() {
  return (
    <footer style={{ background: "var(--bg-panel)", borderTop: "1px solid var(--border)" }}>
      <div className="max-w-7xl mx-auto px-5 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="md:col-span-2">
            <div className="mb-3">
              <img src="/images/logo.png" alt="LineUp VR" className="h-24 object-fill" style={{ width: "260px" }} />
            </div>
            <p className="text-sm font-medium mb-2" style={{ color: "var(--text-3)" }}>Travelling the world</p>
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: "var(--text-3)" }}>
              Explorez le monde entier en panoramas 360° interactifs haute résolution. Compatible casques VR, smartphone et desktop.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {[Instagram, Youtube, Twitter, Mail].map((Icon, i) => (
                <button
                  key={i}
                  className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
                  style={{ color: "var(--text-3)", border: "1px solid var(--border)" }}
                >
                  <Icon size={15} />
                </button>
              ))}
            </div>
          </div>

          {Object.entries(LINKS).map(([section, items]) => (
            <div key={section}>
              <h4 className="text-[11px] font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--text-4)" }}>
                {section}
              </h4>
              <ul className="space-y-2.5">
                {items.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} className="text-sm transition-colors hover:opacity-80"
                      style={{ color: "var(--text-3)" }}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-8"
          style={{ borderTop: "1px solid var(--border)" }}>
          <p className="text-xs" style={{ color: "var(--text-4)" }}>
            © 2026 LineUp_VR — Travelling the World. Tous droits réservés.
          </p>
          <div className="flex items-center gap-4 text-xs" style={{ color: "var(--text-4)" }}>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Serveur actif
            </span>
            <span>Meta Quest · Apple Vision · Cardboard</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
