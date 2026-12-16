"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { login, getSession } from "@/lib/adminAuth";
import { Eye, EyeOff, Lock, Mail, Globe, AlertCircle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd]   = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  useEffect(() => { if (getSession()) router.replace("/admin"); }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const user = login(email, password);
    setLoading(false);
    if (user) router.replace("/admin");
    else setError("Email ou mot de passe incorrect.");
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-ink overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)", backgroundSize: "40px 40px" }} />

      {/* Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl opacity-10"
        style={{ background: "radial-gradient(circle,#fff 0%,transparent 70%)" }} />

      <div className="relative w-full max-w-sm mx-4 rounded-2xl overflow-hidden"
        style={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 32px 80px rgba(0,0,0,0.6)" }}>

        {/* Top bar */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/30 to-transparent" />

        <div className="p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center mb-3">
              <Globe size={20} className="text-black" />
            </div>
            <div className="text-white text-lg font-bold" style={{ fontFamily: "var(--font-outfit)" }}>LineUp_VR</div>
            <div className="text-white/30 text-xs mt-0.5">Administration</div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-white/40 text-xs uppercase tracking-wide mb-1.5">Email</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  placeholder="admin@lineup-vr.com"
                  className="w-full pl-9 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-all"
                  style={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.08)" }}
                  onFocus={e => (e.target.style.borderColor = "rgba(255,255,255,0.3)")}
                  onBlur={e  => (e.target.style.borderColor = "rgba(255,255,255,0.08)")} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-white/40 text-xs uppercase tracking-wide mb-1.5">Mot de passe</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" />
                <input type={showPwd ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} required
                  placeholder="••••••••••"
                  className="w-full pl-9 pr-11 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-all"
                  style={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.08)" }}
                  onFocus={e => (e.target.style.borderColor = "rgba(255,255,255,0.3)")}
                  onBlur={e  => (e.target.style.borderColor = "rgba(255,255,255,0.08)")} />
                <button type="button" onClick={() => setShowPwd(p => !p)} tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors">
                  {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-red-400"
                style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                <AlertCircle size={14} /> {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 mt-2">
              {loading
                ? <><span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" /> Connexion…</>
                : <><Lock size={13} /> Se connecter</>}
            </button>
          </form>

          {/* Hint */}
          <details className="mt-5">
            <summary className="text-white/20 text-xs text-center cursor-pointer hover:text-white/40 transition-colors select-none">
              Accès démo
            </summary>
            <div className="mt-3 p-3 rounded-xl text-xs font-mono text-white/40 space-y-1"
              style={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.06)" }}>
              <p>admin@lineup-vr.com</p>
              <p>LineUpVR2030!</p>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
