import { panoramas } from "@/lib/data";
import { Globe, Camera, Users, Award } from "lucide-react";

export default function AProposPage() {
  const totalViews = panoramas.reduce((s, p) => s + p.views, 0);

  return (
    <div className="min-h-screen bg-ink pt-16">
      {/* Hero */}
      <div className="relative py-24 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1517821362941-f7f753200fef?w=1400&q=80"
          alt="" className="absolute inset-0 w-full h-full object-cover opacity-15" />
        <div className="relative max-w-4xl mx-auto px-5 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Globe size={16} className="text-white/40" />
            <span className="text-white/40 text-xs uppercase tracking-widest">Notre mission</span>
          </div>
          <h1 className="text-6xl font-bold text-white mb-6" style={{ fontFamily: "var(--font-outfit)" }}>
            Travelling<br />the World
          </h1>
          <p className="text-white/55 text-xl leading-relaxed max-w-2xl mx-auto">
            LineUp_VR documente les destinations les plus spectaculaires du monde en panoramas 360° haute résolution, accessibles à tous depuis n'importe où.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="border-y border-white/5 py-12">
        <div className="max-w-5xl mx-auto px-5 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { icon: Camera, value: `${panoramas.length}+`, label: "Panoramas 360°" },
            { icon: Eye,   value: `${(totalViews/1000).toFixed(0)}k+`, label: "Vues totales" },
            { icon: Globe, value: "1", label: "Pays couverts" },
            { icon: Award, value: "8K", label: "Résolution max" },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label}>
              <Icon size={20} className="mx-auto mb-2 text-white/30" />
              <div className="text-white text-3xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>{value}</div>
              <div className="text-white/35 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Mission */}
      <div className="max-w-4xl mx-auto px-5 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div>
            <h2 className="text-white text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-outfit)" }}>Notre vision</h2>
            <p className="text-white/50 leading-relaxed">
              Rendre le voyage accessible à tous. Grâce aux panoramas 360° en ultra haute résolution, chaque personne peut explorer les merveilles du monde depuis chez elle — que ce soit sur un smartphone, un ordinateur ou un casque VR.
            </p>
          </div>
          <div>
            <h2 className="text-white text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-outfit)" }}>Notre technologie</h2>
            <p className="text-white/50 leading-relaxed">
              Nous utilisons des caméras 360° professionnelles, des drones et des équipements spécialisés pour capturer chaque lieu dans son intégralité. Chaque panorama est traité et optimisé pour une expérience immersive maximale.
            </p>
          </div>
        </div>

        {/* Compatibility */}
        <div id="tech" className="mt-16 p-8 rounded-2xl text-center" style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="text-5xl mb-4">🥽</div>
          <h3 className="text-white text-2xl font-bold mb-3" style={{ fontFamily: "var(--font-outfit)" }}>Compatibilité VR & WebXR</h3>
          <p className="text-white/45 mb-6 max-w-lg mx-auto">
            Tous nos panoramas sont développés avec le standard WebXR et sont compatibles avec les principaux casques de réalité virtuelle du marché.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            {["Meta Quest 2/3/Pro", "Apple Vision Pro", "Google Cardboard", "HTC Vive", "Samsung Gear VR", "WebXR Browser"].map(d => (
              <span key={d} className="px-4 py-2 rounded-full text-xs text-white/55 border border-white/12">{d}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Eye({ size, className }: { size: number; className: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
}
