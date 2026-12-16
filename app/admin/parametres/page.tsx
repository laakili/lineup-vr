"use client";

import { resetToDefault } from "@/lib/store";
import { useState } from "react";
import { AlertCircle, RotateCcw, Check } from "lucide-react";

export default function ParametresPage() {
  const [resetDone, setResetDone] = useState(false);
  const [confirm, setConfirm]     = useState(false);

  const handleReset = () => {
    resetToDefault();
    setResetDone(true);
    setConfirm(false);
    setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-white text-xl font-bold mb-6" style={{ fontFamily: "var(--font-outfit)" }}>Paramètres</h1>

      <div className="space-y-4">
        {/* Site info */}
        <div className="p-5 rounded-2xl" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
          <h2 className="text-white font-semibold text-sm mb-4">Informations du site</h2>
          <div className="space-y-3">
            {[
              { label: "Nom du projet", value: "LineUp_VR" },
              { label: "Slogan",        value: "Travelling the World" },
              { label: "Version",       value: "1.0.0" },
              { label: "Port",          value: "3006" },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <span className="text-white/40 text-sm">{label}</span>
                <span className="text-white/80 text-sm font-medium">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Data */}
        <div className="p-5 rounded-2xl" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
          <h2 className="text-white font-semibold text-sm mb-2">Données</h2>
          <p className="text-white/35 text-xs mb-4">
            Les panoramas sont stockés dans le localStorage du navigateur. Réinitialiser restaure les données par défaut.
          </p>

          {resetDone && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-emerald-400 mb-4"
              style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)" }}>
              <Check size={13} /> Données réinitialisées.
            </div>
          )}

          {!confirm ? (
            <button onClick={() => setConfirm(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-red-400 border border-red-400/20 hover:bg-red-400/10 transition-colors">
              <RotateCcw size={13} /> Réinitialiser les données
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-yellow-400 text-xs">
                <AlertCircle size={13} /> Confirmer la réinitialisation ?
              </div>
              <button onClick={handleReset}
                className="px-3 py-1.5 rounded-lg text-xs text-white bg-red-500 hover:bg-red-600 transition-colors">
                Oui, réinitialiser
              </button>
              <button onClick={() => setConfirm(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-white/50 border border-white/10 hover:bg-white/8 transition-colors">
                Annuler
              </button>
            </div>
          )}
        </div>

        {/* Compte */}
        <div className="p-5 rounded-2xl" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
          <h2 className="text-white font-semibold text-sm mb-4">Compte administrateur</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-1">
              <span className="text-white/40">Email</span>
              <span className="text-white/70 font-mono text-xs">admin@lineup-vr.com</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-white/40">Rôle</span>
              <span className="text-white/70">Administrateur</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
