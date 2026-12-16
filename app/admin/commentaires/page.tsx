"use client";

import { useState, useEffect } from "react";
import {
  getComments, updateCommentStatus, deleteComment,
  getPhotoComments, updatePhotoCommentStatus, deletePhotoComment,
  type VideoComment, type PhotoComment, type CommentStatus,
} from "@/lib/commentsStore";
import { Star, Trash2, CheckCircle, XCircle, Filter, MessageSquare, Camera, Play } from "lucide-react";

const STATUS_LABELS: Record<CommentStatus, { label: string; color: string; bg: string }> = {
  pending:  { label: "En attente", color: "#d4a017", bg: "rgba(212,160,23,0.12)"  },
  approved: { label: "Approuvé",   color: "#1a9a50", bg: "rgba(26,154,80,0.12)"   },
  rejected: { label: "Rejeté",     color: "#c0392b", bg: "rgba(192,57,43,0.12)"   },
};

type UnifiedComment = {
  id: string; name: string; email: string; rating: number; text: string;
  date: string; status: CommentStatus;
  contentType: "video" | "photo";
  contentTitle: string; contentId: string;
};

export default function AdminCommentaires() {
  const [comments, setComments] = useState<UnifiedComment[]>([]);
  const [filter, setFilter]     = useState<CommentStatus | "all">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "video" | "photo">("all");

  const reload = async () => {
    const [vcs, pcs] = await Promise.all([getComments(), getPhotoComments()]);
    const videos: UnifiedComment[] = vcs.map(c => ({
      id: c.id, name: c.name, email: c.email, rating: c.rating,
      text: c.text, date: c.date, status: c.status,
      contentType: "video", contentTitle: c.videoTitle, contentId: c.videoId,
    }));
    const photos: UnifiedComment[] = pcs.map(c => ({
      id: c.id, name: c.name, email: c.email, rating: c.rating,
      text: c.text, date: c.date, status: c.status,
      contentType: "photo", contentTitle: c.photoTitle, contentId: c.photoId,
    }));
    setComments([...videos, ...photos].sort((a, b) => b.date.localeCompare(a.date)));
  };

  useEffect(() => { reload(); }, []);

  const approve = async (c: UnifiedComment) => {
    if (c.contentType === "video") await updateCommentStatus(c.id, "approved");
    else await updatePhotoCommentStatus(c.id, "approved");
    reload();
  };
  const reject = async (c: UnifiedComment) => {
    if (c.contentType === "video") await updateCommentStatus(c.id, "rejected");
    else await updatePhotoCommentStatus(c.id, "rejected");
    reload();
  };
  const remove = async (c: UnifiedComment) => {
    if (c.contentType === "video") await deleteComment(c.id);
    else await deletePhotoComment(c.id);
    reload();
  };

  const filtered = comments
    .filter(c => filter === "all" || c.status === filter)
    .filter(c => typeFilter === "all" || c.contentType === typeFilter);

  const counts = {
    all:      comments.length,
    pending:  comments.filter(c => c.status === "pending").length,
    approved: comments.filter(c => c.status === "approved").length,
    rejected: comments.filter(c => c.status === "rejected").length,
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold" style={{ fontFamily: "var(--font-outfit)" }}>Commentaires</h1>
          <p className="text-white/30 text-sm mt-0.5">Modérer les avis laissés sur les photos et vidéos</p>
        </div>
        <div className="flex items-center gap-1.5">
          {counts.pending > 0 && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold text-white animate-pulse"
              style={{ background: "#d4a017" }}>
              {counts.pending} en attente
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {([["all","Tous","#ffffff"],["pending","En attente","#d4a017"],["approved","Approuvés","#1a9a50"],["rejected","Rejetés","#c0392b"]] as const).map(([k, l, c]) => (
          <button key={k} onClick={() => setFilter(k)}
            className="p-4 rounded-2xl text-left transition-all"
            style={{
              background: filter === k ? `${c}18` : "#161616",
              border:     `1px solid ${filter === k ? c : "rgba(255,255,255,0.07)"}`,
            }}>
            <p className="text-2xl font-bold" style={{ color: c, fontFamily: "var(--font-outfit)" }}>{counts[k]}</p>
            <p className="text-white/40 text-xs mt-0.5">{l}</p>
          </button>
        ))}
      </div>

      {/* Liste */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/6 flex-wrap gap-3">
          <h2 className="text-white font-semibold text-sm flex items-center gap-2">
            <MessageSquare size={14} className="text-white/40" />
            {filter === "all" ? "Tous les commentaires" : STATUS_LABELS[filter as CommentStatus].label}
            <span className="text-white/30">({filtered.length})</span>
          </h2>
          <div className="flex items-center gap-3">
            {/* Type filter */}
            <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
              {([["all","Tous"],["video","Vidéos"],["photo","Photos"]] as const).map(([v, l]) => (
                <button key={v} onClick={() => setTypeFilter(v)}
                  className="px-3 py-1.5 text-[11px] transition-colors"
                  style={{
                    background: typeFilter === v ? "rgba(255,255,255,0.1)" : "transparent",
                    color: typeFilter === v ? "white" : "rgba(255,255,255,0.35)",
                  }}>{l}</button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <Filter size={12} className="text-white/30" />
              <select value={filter} onChange={e => setFilter(e.target.value as any)}
                className="bg-transparent text-white/40 text-xs outline-none cursor-pointer">
                <option value="all">Tous statuts</option>
                <option value="pending">En attente</option>
                <option value="approved">Approuvés</option>
                <option value="rejected">Rejetés</option>
              </select>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <MessageSquare size={32} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/25 text-sm">Aucun commentaire</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filtered.map(c => (
              <div key={`${c.contentType}-${c.id}`} className="px-5 py-5 hover:bg-white/2 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm font-bold"
                    style={{ background: "rgba(26,58,122,0.6)" }}>
                    {(c.name[0] ?? "?").toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="text-white text-sm font-semibold">{c.name}</span>
                      {c.email && <span className="text-white/30 text-xs">{c.email}</span>}
                      <span className="text-white/20 text-xs">·</span>
                      <span className="text-white/30 text-xs">
                        {new Date(c.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{ color: STATUS_LABELS[c.status].color, background: STATUS_LABELS[c.status].bg }}>
                        {STATUS_LABELS[c.status].label}
                      </span>
                    </div>

                    <p className="text-white/30 text-xs mb-2 flex items-center gap-1.5">
                      {c.contentType === "video"
                        ? <><Play size={9} className="text-red-400" /> Vidéo : <span className="text-white/50">{c.contentTitle}</span></>
                        : <><Camera size={9} className="text-blue-400" /> Photo : <span className="text-white/50">{c.contentTitle}</span></>
                      }
                    </p>

                    <div className="flex items-center gap-1 mb-2">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={12} className={`fill-current ${c.rating >= s ? "text-yellow-400" : "text-white/15"}`} />
                      ))}
                      <span className="text-white/40 text-xs ml-1">{c.rating}/5</span>
                    </div>

                    <p className="text-white/70 text-sm leading-relaxed bg-white/4 px-3 py-2.5 rounded-xl">
                      {c.text}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    {c.status !== "approved" && (
                      <button onClick={() => approve(c)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-80"
                        style={{ background: "rgba(26,154,80,0.15)", color: "#1a9a50" }}>
                        <CheckCircle size={12} /> Approuver
                      </button>
                    )}
                    {c.status !== "rejected" && (
                      <button onClick={() => reject(c)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-80"
                        style={{ background: "rgba(192,57,43,0.15)", color: "#c0392b" }}>
                        <XCircle size={12} /> Rejeter
                      </button>
                    )}
                    <button onClick={() => remove(c)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-80"
                      style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.3)" }}>
                      <Trash2 size={12} /> Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
