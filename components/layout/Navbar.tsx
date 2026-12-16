"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, Mail, Tag, ChevronDown, Globe2 } from "lucide-react";

const NAV = [
  { label: "Vidéo 4K / 360°", href: "/videos" },
  { label: "Photo 360°",      href: "/photos" },
  { label: "Photogallery",    href: "/galerie" },
  { label: "Carte",           href: "/map" },
  { label: "Our Services",    href: "/services" },
];

const LANGS = ["FR", "EN", "AR", "ES"];

export default function Navbar() {
  const path = usePathname();
  const [open,     setOpen]     = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lang,     setLang]     = useState("FR");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = () => setLangOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  if (path.startsWith("/admin")) return null;

  return (
    <header
      className="fixed top-0 left-0 right-0 z-[2000] transition-all duration-300"
      style={{
        background:     "rgba(249,251,249,0.98)",
        backdropFilter: "blur(20px)",
        borderBottom:   "1px solid var(--border-l)",
        boxShadow:      scrolled ? "0 2px 32px rgba(28,42,30,0.08)" : "none",
      }}
    >
      <div
        className="w-full px-4 grid items-center"
        style={{ gridTemplateColumns: "1fr auto 1fr", height: "72px" }}
      >

        {/* ── Logo ── */}
        <Link href="/" className="justify-self-start flex-shrink-0 flex items-center"
          style={{ height: "70px", overflow: "hidden" }}>
          <img
            src="/images/logo-circle.png"
            alt=""
            className="object-contain flex-shrink-0"
            style={{ height: "64px", width: "64px" }}
          />
          <img
            src="/images/logo.png"
            alt="LineUp VR"
            className="object-contain"
            style={{ height: "130px", width: "auto", marginLeft: "-38px" }}
          />
        </Link>

        {/* ── Nav centre ── */}
        <nav className="hidden lg:flex items-center">
          {NAV.map(({ label, href }) => {
            const active = path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`nav-link px-4 py-2 text-[13.5px] font-medium whitespace-nowrap${active ? " active" : ""}`}
                style={{ color: active ? "var(--primary)" : "var(--text-2)" }}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* ── Actions droite ── */}
        <div className="hidden lg:flex items-center gap-2 justify-self-end">

          {/* Langue */}
          <div className="relative" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setLangOpen(v => !v)}
              className="flex items-center gap-1.5 px-3 h-9 rounded-full text-[13px] font-medium transition-colors hover:bg-black/5"
              style={{ color: "var(--text-2)" }}
            >
              <Globe2 size={13} style={{ color: "var(--text-3)" }} />
              {lang}
              <ChevronDown
                size={11}
                style={{ color: "var(--text-4)" }}
                className={`transition-transform duration-200 ${langOpen ? "rotate-180" : ""}`}
              />
            </button>

            {langOpen && (
              <div
                className="absolute right-0 top-full mt-2 py-1.5 rounded-2xl shadow-xl z-50 min-w-[90px]"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                {LANGS.map(l => (
                  <button
                    key={l}
                    onClick={() => { setLang(l); setLangOpen(false); }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-[13px] transition-colors hover:bg-black/5"
                    style={{
                      color:      l === lang ? "var(--primary)" : "var(--text-2)",
                      fontWeight: l === lang ? 600 : 400,
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Séparateur */}
          <div className="w-px h-5 mx-1" style={{ background: "var(--border)" }} />

          {/* Contact — CTA plein */}
          <Link
            href="/contact"
            className="flex items-center gap-1.5 px-4 h-9 rounded-full text-[13px] font-semibold transition-all hover:opacity-85"
            style={{ background: "var(--primary)", color: "white" }}
          >
            <Mail size={13} />
            Contact
          </Link>

          {/* Tarifs — CTA outline */}
          <Link
            href="/tarifs"
            className="flex items-center gap-1.5 px-4 h-9 rounded-full text-[13px] font-semibold transition-all hover:bg-black/5"
            style={{ color: "var(--primary)", border: "1.5px solid var(--primary)" }}
          >
            <Tag size={13} />
            Tarifs
          </Link>
        </div>

        {/* ── Mobile burger ── */}
        <button
          className="lg:hidden p-2 rounded-xl justify-self-end transition-colors hover:bg-black/5"
          style={{ color: "var(--text-2)" }}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* ── Menu mobile ── */}
      {open && (
        <div className="lg:hidden" style={{ background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
          <div className="px-4 py-4 space-y-0.5">
            {NAV.map(({ label, href }) => {
              const active = path.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-colors"
                  style={{
                    color:      active ? "var(--primary)" : "var(--text-2)",
                    background: active ? "rgba(26,58,122,0.07)" : "transparent",
                  }}
                >
                  {label}
                </Link>
              );
            })}

            <div className="flex items-center gap-2 pt-4 mt-2" style={{ borderTop: "1px solid var(--border)" }}>
              <Link href="/contact" onClick={() => setOpen(false)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-full text-sm font-semibold"
                style={{ background: "var(--primary)", color: "white" }}>
                <Mail size={13} /> Contact
              </Link>
              <Link href="/tarifs" onClick={() => setOpen(false)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-full text-sm font-semibold"
                style={{ color: "var(--primary)", border: "1.5px solid var(--primary)" }}>
                <Tag size={13} /> Tarifs
              </Link>
            </div>

            <div className="flex items-center gap-2 pt-2">
              {LANGS.map(l => (
                <button key={l} onClick={() => setLang(l)}
                  className="flex-1 py-2 rounded-full text-xs font-medium transition-all"
                  style={{
                    background: l === lang ? "var(--primary)" : "transparent",
                    color:      l === lang ? "white" : "var(--text-3)",
                    border:     "1px solid " + (l === lang ? "var(--primary)" : "var(--border)"),
                  }}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
