"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  MapPin, Clock, Star, Play, Send, ShoppingCart,
  ThumbsUp, Share2, ChevronLeft, User, CheckCircle2
} from "lucide-react";
import { saveComment, saveOrder, getComments } from "@/lib/commentsStore";
import { getVideos, type VideoEntry } from "@/lib/videoData";
import YouTube360Player from "@/components/ui/YouTube360Player";

type Video = VideoEntry;

const REGION_INFO: Record<string, { desc: string; facts: { label: string; value: string }[] }> = {
  "1": {
    desc: "Les Alpes suisses constituent l'un des massifs montagneux les plus spectaculaires d'Europe. Avec des sommets dépassant les 4 000 mètres, dont le Mont Rose et le Cervin, elles offrent des panoramas à couper le souffle à chaque saison. La région est réputée pour ses villages pittoresques, ses glaciers impressionnants et sa biodiversité unique.",
    facts: [{ label: "Altitude max", value: "4 634 m" }, { label: "Superficie", value: "57 000 km²" }, { label: "Pays traversés", value: "8 pays" }, { label: "Meilleure saison", value: "Juin – Septembre" }],
  },
  "default": {
    desc: "Cette destination exceptionnelle offre des paysages uniques capturés en 360° haute résolution. Une immersion totale dans des environnements naturels ou urbains extraordinaires, accessible depuis chez vous avec un casque VR ou sur votre écran.",
    facts: [{ label: "Format", value: "360° Équirectangulaire" }, { label: "Résolution", value: "4K – 8K" }, { label: "Compatible", value: "Meta Quest, Vision Pro" }, { label: "Son", value: "Spatial 3D" }],
  },
};

const COMMENTS_INIT = [
  { id: "1", name: "Sophie M.", date: "Il y a 2 jours", rating: 5, text: "Une immersion absolument incroyable ! On se sent vraiment présent sur les sommets alpins. Qualité irréprochable.", avatar: "S" },
  { id: "2", name: "Karim B.", date: "Il y a 5 jours", rating: 4, text: "Très belle vidéo 360°, le son spatial ajoute vraiment à l'expérience. J'aurais aimé une version encore plus longue.", avatar: "K" },
  { id: "3", name: "Laura T.", date: "Il y a 1 semaine", rating: 5, text: "Parfait pour préparer notre voyage en Suisse. On a l'impression de déjà connaître les lieux. Merci LineUp VR !", avatar: "L" },
];

export default function VideoPlayerPage() {
  const { id } = useParams<{ id: string }>();
  const [video, setVideo]       = useState<Video | null>(null);
  const [likes, setLikes]       = useState(247);
  const [liked, setLiked]       = useState(false);
  const [rating, setRating]     = useState(0);
  const [hoverStar, setHoverStar] = useState(0);
  const [comments, setComments] = useState(COMMENTS_INIT);
  const [commentForm, setCommentForm] = useState({ name: "", email: "", text: "", rating: 5 });
  const [orderForm, setOrderForm] = useState({ name: "", email: "", phone: "", format: "4K 360°", usage: "Personnel", message: "" });
  const [commentSent, setCommentSent]   = useState(false);
  const [orderSent, setOrderSent]       = useState(false);
  const [suggested, setSuggested]       = useState<Video[]>([]);

  useEffect(() => {
    (async () => {
      const all = await getVideos();
      const v   = all.find(v => v.id === id) ?? all[0];
      setVideo(v);
      setSuggested(all.filter(v => v.id !== id).slice(0, 4));

      const stored = (await getComments())
        .filter(c => c.videoId === id && c.status === "approved")
        .map(c => ({
          id: c.id, name: c.name, rating: c.rating, text: c.text,
          date: new Date(c.date).toLocaleDateString("fr-FR"),
          avatar: (c.name[0] ?? "A").toUpperCase(),
        }));
      if (stored.length > 0) setComments(stored);
    })();
  }, [id]);
  const info = REGION_INFO[id] ?? REGION_INFO["default"];
  const avgRating = (comments.reduce((s, c) => s + c.rating, 0) / comments.length).toFixed(1);

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentForm.text.trim() || !video) return;
    saveComment({
      videoId: video.id, videoTitle: video.title,
      name: commentForm.name || "Anonyme", email: commentForm.email,
      rating: commentForm.rating, text: commentForm.text,
    });
    setCommentForm({ name: "", email: "", text: "", rating: 5 });
    setCommentSent(true);
    setTimeout(() => setCommentSent(false), 3000);
  };

  const submitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!video) return;
    saveOrder({
      videoId: video.id, videoTitle: video.title,
      name: orderForm.name, email: orderForm.email, phone: orderForm.phone,
      format: orderForm.format, usage: orderForm.usage, message: orderForm.message,
    });
    setOrderSent(true);
  };

  if (!video) return null;

  return (
    <main style={{ background: "var(--bg)", minHeight: "100vh", paddingTop: "72px" }}>

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-5 py-3">
        <Link href="/videos" className="flex items-center gap-1.5 text-sm transition-colors"
          style={{ color: "var(--text-3)" }}>
          <ChevronLeft size={14} /> Retour aux vidéos
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-5 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── Colonne principale ── */}
          <div className="lg:col-span-2 space-y-8">

            {/* ── Lecteur YouTube ── */}
            <div className="rounded-2xl overflow-hidden" style={{ boxShadow: "0 4px 32px rgba(17,30,60,0.12)" }}>
              <div className="relative w-full" style={{ aspectRatio: "16/9", background: "#0a0a1a" }}>
                {video.youtubeId ? (
                  <YouTube360Player
                    videoId={video.youtubeId}
                    title={video.title}
                    is360={video.videoType === "360"}
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <img src={video.thumbnail} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
                    <div className="relative z-10 flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-full flex items-center justify-center"
                        style={{ background: "rgba(26,58,122,0.6)", backdropFilter: "blur(8px)", border: "2px solid rgba(56,184,232,0.4)" }}>
                        <Play size={24} className="text-white fill-white ml-1" />
                      </div>
                      <p className="text-white/60 text-sm text-center px-8">
                        Vidéo non configurée — ajoutez un ID YouTube dans l'admin
                      </p>
                      <Link href="/admin/pages/videos"
                        className="px-4 py-1.5 rounded-full text-xs font-semibold text-white"
                        style={{ background: "var(--primary)" }}>
                        Configurer dans l'admin
                      </Link>
                    </div>
                  </div>
                )}
              </div>
              {video.youtubeId && video.videoType === "360" && (
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  style={{ background: "rgba(56,184,232,0.08)", color: "var(--text-2)" }}>
                  <span>
                    🌐 Vidéo 360° : faites glisser l&apos;image ou utilisez les flèches en haut à gauche
                    pour regarder autour de vous. Pour la réalité virtuelle, ouvrez-la dans YouTube.
                  </span>
                  <a href={`https://www.youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-full font-semibold text-white whitespace-nowrap"
                    style={{ background: "var(--primary)" }}>
                    Ouvrir sur YouTube
                  </a>
                </div>
              )}
            </div>

            {/* ── Titre & actions ── */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    {video.videoType && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                        style={video.videoType === "drone4k"
                          ? { background: "rgba(251,146,60,0.12)", color: "#fb923c", border: "1px solid rgba(251,146,60,0.3)" }
                          : { background: "rgba(56,184,232,0.12)", color: "#38b8e8", border: "1px solid rgba(56,184,232,0.3)" }}>
                        {video.videoType === "drone4k" ? "🚁 Drone 4K" : "🌐 360°"}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                      style={{ background: "var(--primary)" }}>{video.quality}</span>
                    <span className="flex items-center gap-1 text-xs" style={{ color: "var(--text-3)" }}>
                      <Clock size={11} /> {video.duration}
                    </span>
                    <span className="flex items-center gap-1 text-xs" style={{ color: "var(--text-3)" }}>
                      <MapPin size={11} /> {video.place}
                    </span>
                  </div>
                  <h1 className="text-2xl font-bold" style={{ color: "var(--text)", fontFamily: "var(--font-outfit)" }}>
                    {video.title}
                  </h1>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => { setLiked(!liked); setLikes(l => liked ? l - 1 : l + 1); }}
                  className="flex items-center gap-1.5 px-4 h-9 rounded-full text-sm font-medium transition-all"
                  style={{
                    background: liked ? "var(--primary)" : "var(--surface)",
                    color:      liked ? "white" : "var(--text-2)",
                    border:     liked ? "none" : "1px solid var(--border)",
                  }}>
                  <ThumbsUp size={14} className={liked ? "fill-white" : ""} /> {likes}
                </button>
                <button className="flex items-center gap-1.5 px-4 h-9 rounded-full text-sm font-medium transition-all hover:bg-black/5"
                  style={{ color: "var(--text-2)", border: "1px solid var(--border)" }}>
                  <Share2 size={14} /> Partager
                </button>
                <button
                  onClick={() => document.getElementById("order-section")?.scrollIntoView({ behavior: "smooth" })}
                  className="flex items-center gap-1.5 px-4 h-9 rounded-full text-sm font-semibold transition-all hover:opacity-85 text-white"
                  style={{ background: "var(--primary)" }}>
                  <ShoppingCart size={14} /> Commander
                </button>
                <div className="flex items-center gap-1 ml-2">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={14} className={`fill-current ${Number(avgRating) >= s ? "text-yellow-400" : "text-gray-300"}`} />
                  ))}
                  <span className="text-sm font-semibold ml-1" style={{ color: "var(--text-2)" }}>{avgRating}</span>
                  <span className="text-xs ml-0.5" style={{ color: "var(--text-3)" }}>({comments.length} avis)</span>
                </div>
              </div>
            </div>

            {/* ── Info région ── */}
            <div className="rounded-2xl p-6" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--text)", fontFamily: "var(--font-outfit)" }}>
                À propos de cette destination
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                {info.facts.map(f => (
                  <div key={f.label} className="rounded-xl p-3 text-center"
                    style={{ background: "var(--bg)", border: "1px solid var(--border-l)" }}>
                    <p className="text-xs mb-0.5" style={{ color: "var(--text-3)" }}>{f.label}</p>
                    <p className="text-sm font-bold" style={{ color: "var(--primary)" }}>{f.value}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{info.desc}</p>
            </div>

            {/* ── Article ── */}
            {video.article && (video.article.title || video.article.paragraphs?.length > 0 || video.article.images?.length > 0) && (
              <div className="rounded-2xl p-6 sm:p-8 space-y-5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                {video.article.title && (
                  <h2 className="text-lg font-bold" style={{ color: "var(--text)", fontFamily: "var(--font-outfit)" }}>
                    {video.article.title}
                  </h2>
                )}
                {(video.article.paragraphs ?? []).map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{p}</p>
                ))}
                {(video.article.images ?? []).length > 0 && (
                  <div className={`grid gap-4 mt-2 ${video.article.images.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
                    {video.article.images.map((img, i) => (
                      <figure key={i} className="m-0">
                        <div className="rounded-xl overflow-hidden" style={{ background: "var(--bg)" }}>
                          <img src={img.url} alt={img.caption ?? ""} className="w-full object-cover" style={{ maxHeight: "320px" }} />
                        </div>
                        {img.caption && (
                          <figcaption className="text-xs text-center mt-2" style={{ color: "var(--text-3)" }}>{img.caption}</figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Commentaires ── */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
              <div className="px-6 py-5 border-b" style={{ borderColor: "var(--border-l)" }}>
                <h2 className="text-lg font-bold" style={{ color: "var(--text)", fontFamily: "var(--font-outfit)" }}>
                  Commentaires & Évaluations
                  <span className="text-sm font-normal ml-2" style={{ color: "var(--text-3)" }}>({comments.length})</span>
                </h2>
              </div>
              <div className="divide-y" style={{ borderColor: "var(--border-l)" }}>
                {comments.map(c => (
                  <div key={c.id} className="px-6 py-5 flex gap-4">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm font-bold"
                      style={{ background: "var(--primary)" }}>{c.avatar}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>{c.name}</span>
                        <span className="text-xs" style={{ color: "var(--text-4)" }}>{c.date}</span>
                      </div>
                      <div className="flex mb-2">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} size={12} className={`fill-current ${c.rating >= s ? "text-yellow-400" : "text-gray-200"}`} />
                        ))}
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{c.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Formulaire commentaire */}
              <div className="px-6 py-6" style={{ borderTop: "1px solid var(--border-l)", background: "var(--bg)" }}>
                <h3 className="text-sm font-bold mb-4" style={{ color: "var(--text)" }}>Laisser un avis</h3>
                {commentSent ? (
                  <div className="flex items-center gap-2 py-3 px-4 rounded-xl text-sm font-medium"
                    style={{ background: "rgba(26,107,58,0.08)", color: "#1a6b3a" }}>
                    <CheckCircle2 size={16} /> Merci pour votre commentaire !
                  </div>
                ) : (
                  <form onSubmit={submitComment} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Nom</label>
                        <input value={commentForm.name} onChange={e => setCommentForm(f => ({ ...f, name: e.target.value }))}
                          placeholder="Votre nom"
                          className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }} />
                      </div>
                      <div>
                        <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Email</label>
                        <input type="email" value={commentForm.email} onChange={e => setCommentForm(f => ({ ...f, email: e.target.value }))}
                          placeholder="votre@email.com"
                          className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }} />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Note</label>
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(s => (
                          <button key={s} type="button"
                            onMouseEnter={() => setHoverStar(s)} onMouseLeave={() => setHoverStar(0)}
                            onClick={() => setCommentForm(f => ({ ...f, rating: s }))}>
                            <Star size={22} className={`fill-current transition-colors ${(hoverStar || commentForm.rating) >= s ? "text-yellow-400" : "text-gray-200"}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Commentaire *</label>
                      <textarea value={commentForm.text} onChange={e => setCommentForm(f => ({ ...f, text: e.target.value }))}
                        required placeholder="Partagez votre expérience..." rows={3}
                        className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
                        style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }} />
                    </div>
                    <button type="submit"
                      className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all hover:opacity-85"
                      style={{ background: "var(--primary)" }}>
                      <Send size={13} /> Publier
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* ── Commander la vidéo ── */}
            <div id="order-section" className="rounded-2xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
              <div className="px-6 py-5" style={{ background: "linear-gradient(135deg, var(--primary) 0%, #0d2560 100%)" }}>
                <h2 className="text-white text-lg font-bold" style={{ fontFamily: "var(--font-outfit)" }}>
                  Commander cette vidéo
                </h2>
                <p className="text-white/60 text-sm mt-0.5">
                  Obtenez le fichier haute résolution sans watermark, optimisé pour votre casque VR
                </p>
              </div>
              {orderSent ? (
                <div className="px-6 py-10 text-center">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                    style={{ background: "rgba(26,58,122,0.08)" }}>
                    <CheckCircle2 size={28} style={{ color: "var(--primary)" }} />
                  </div>
                  <p className="font-bold text-base mb-1" style={{ color: "var(--text)" }}>Demande envoyée !</p>
                  <p className="text-sm" style={{ color: "var(--text-3)" }}>Notre équipe vous contactera sous 24h avec un devis personnalisé.</p>
                </div>
              ) : (
                <form onSubmit={submitOrder} className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[["name","Nom complet *","text","Votre nom"],["email","Email *","email","votre@email.com"],["phone","Téléphone","tel","+212 6XX XXX XXX"]].map(([f,l,t,p]) => (
                      <div key={f} className={f === "name" ? "" : ""}>
                        <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>{l}</label>
                        <input type={t} required={l.includes("*")}
                          value={(orderForm as any)[f]} onChange={e => setOrderForm(o => ({ ...o, [f]: e.target.value }))}
                          placeholder={p}
                          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                          style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }} />
                      </div>
                    ))}
                    <div>
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Format souhaité</label>
                      <select value={orderForm.format} onChange={e => setOrderForm(o => ({ ...o, format: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                        style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }}>
                        <option>4K 360°</option><option>8K 360°</option><option>4K Standard</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Usage</label>
                      <select value={orderForm.usage} onChange={e => setOrderForm(o => ({ ...o, usage: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                        style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }}>
                        <option>Personnel</option><option>Commercial</option><option>Événement</option><option>Éducation</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs mb-1 block" style={{ color: "var(--text-3)" }}>Message / besoins spécifiques</label>
                    <textarea value={orderForm.message} onChange={e => setOrderForm(o => ({ ...o, message: e.target.value }))}
                      placeholder="Décrivez votre projet ou vos besoins particuliers..." rows={3}
                      className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                      style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)" }} />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <p className="text-xs" style={{ color: "var(--text-3)" }}>Réponse sous 24h · Devis gratuit</p>
                    <button type="submit"
                      className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white transition-all hover:opacity-85"
                      style={{ background: "linear-gradient(135deg, var(--primary), #0d2560)" }}>
                      <ShoppingCart size={15} /> Envoyer la demande
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* ── Sidebar droite : vidéos suggérées ── */}
          <div className="space-y-4">
            <h2 className="text-base font-bold" style={{ color: "var(--text)", fontFamily: "var(--font-outfit)" }}>
              Vidéos suggérées
            </h2>
            {suggested.map(v => (
              <Link key={v.id} href={`/videos/${v.id}`}
                className="group flex gap-3 rounded-xl overflow-hidden transition-all hover:-translate-y-0.5"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                <div className="relative flex-shrink-0 overflow-hidden rounded-l-xl" style={{ width: "120px", aspectRatio: "16/9" }}>
                  <img src={v.thumbnail} alt={v.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}>
                      <Play size={12} className="text-white fill-white ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] text-white font-bold"
                    style={{ background: "rgba(0,0,0,0.7)" }}>{v.duration}</div>
                </div>
                <div className="flex-1 py-2.5 pr-3 min-w-0">
                  <p className="text-sm font-semibold leading-tight line-clamp-2 mb-1" style={{ color: "var(--text)" }}>{v.title}</p>
                  <p className="flex items-center gap-1 text-xs" style={{ color: "var(--text-3)" }}>
                    <MapPin size={9} /> {v.place}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    {v.videoType && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold"
                        style={v.videoType === "drone4k"
                          ? { background: "rgba(251,146,60,0.12)", color: "#fb923c" }
                          : { background: "rgba(56,184,232,0.12)", color: "#38b8e8" }}>
                        {v.videoType === "drone4k" ? "🚁 Drone 4K" : "🌐 360°"}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold text-white"
                      style={{ background: "var(--primary)" }}>{v.quality}</span>
                  </div>
                </div>
              </Link>
            ))}

            {/* CTA commander */}
            <div className="rounded-2xl p-5 text-center mt-6"
              style={{ background: "linear-gradient(135deg, var(--primary) 0%, #0d2560 100%)" }}>
              <User size={28} className="text-white/40 mx-auto mb-3" />
              <p className="text-white font-bold text-sm mb-1">Vous cherchez une vidéo sur mesure ?</p>
              <p className="text-white/60 text-xs mb-4">Nous capturons n'importe quelle destination en 360°</p>
              <Link href="/contact"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white transition-all hover:opacity-85"
                style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.25)" }}>
                Nous contacter
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
