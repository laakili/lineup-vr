"use client";
import Link from "next/link";
import { Play, Clock, MapPin, Youtube } from "lucide-react";
import type { VideoEntry } from "@/lib/videoData";

export type { VideoEntry };

interface Props { videos: VideoEntry[] }

export default function VideosSection({ videos }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {videos.map(v => (
        <Link
          key={v.id}
          href={`/videos/${v.id}`}
          className="group relative rounded-2xl overflow-hidden block transition-all hover:-translate-y-1"
          style={{ aspectRatio: "16/9", background: "#111" }}
        >
          {/* Thumbnail */}
          <img
            src={v.thumbnail}
            alt={v.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />

          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300 group-hover:opacity-80" />

          {/* Quality badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold text-black bg-white">{v.quality}</span>
            {v.youtubeId && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold text-white"
                style={{ background: "#FF0000" }}>
                <Youtube size={9} fill="currentColor" stroke="none" /> YouTube
              </span>
            )}
          </div>

          {/* Duration */}
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded text-[10px] text-white/70"
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
            <Clock size={9} /> {v.duration}
          </div>

          {/* Play button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110"
              style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "2px solid rgba(255,255,255,0.3)" }}>
              <Play size={20} className="text-white fill-white ml-1" />
            </div>
          </div>

          {/* Bottom info */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <p className="text-white font-semibold text-sm line-clamp-1 group-hover:text-white/90 transition-colors">
              {v.title}
            </p>
            <p className="flex items-center gap-1 text-white/50 text-xs mt-1">
              <MapPin size={10} /> {v.place}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
