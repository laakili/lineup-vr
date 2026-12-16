"use client";

import Link from "next/link";
import { Eye, MapPin } from "lucide-react";

interface Props {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  country: string;
  thumbnail: string;
  views: number;
  isNew?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function PanoramaCard({
  id, title, subtitle, location, country, thumbnail, views, isNew, size = "md",
}: Props) {
  const h = size === "lg" ? "h-80" : size === "sm" ? "h-44" : "h-60";

  return (
    <Link href={`/panorama/${id}`} className="group block">
      <div className={`relative ${h} overflow-hidden rounded-xl`} style={{ background: "#111" }}>
        {/* Thumb */}
        <img
          src={thumbnail}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold text-white bg-black/50 backdrop-blur-sm border border-white/10">
            360°
          </span>
          {isNew && (
            <span className="px-2 py-1 rounded-md text-[10px] font-bold text-black bg-white">
              NEW
            </span>
          )}
        </div>

        {/* Bottom info */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-white font-semibold text-sm leading-snug line-clamp-1"
            style={{ fontFamily: "var(--font-outfit)" }}>
            {title}
          </h3>
          <p className="text-white/55 text-xs mt-0.5 line-clamp-1">{subtitle}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="flex items-center gap-1 text-white/45 text-[11px]">
              <MapPin size={10} /> {location}, {country}
            </span>
            <span className="flex items-center gap-1 text-white/45 text-[11px]">
              <Eye size={10} /> {(views / 1000).toFixed(0)}k
            </span>
          </div>
        </div>

        {/* Hover ring */}
        <div className="absolute inset-0 rounded-xl border border-white/0 group-hover:border-white/20 transition-all duration-300" />
      </div>
    </Link>
  );
}
