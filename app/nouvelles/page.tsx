import { news } from "@/lib/data";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";

export default function NouvellesPage() {
  const [featured, ...rest] = news;
  return (
    <div className="min-h-screen bg-ink pt-16">
      <div className="py-14 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-5">
          <p className="text-white/35 text-xs uppercase tracking-widest mb-2">Actualités</p>
          <h1 className="text-5xl font-bold text-white" style={{ fontFamily: "var(--font-outfit)" }}>Nouvelles</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 py-12">
        {/* Featured */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          <div className="rounded-2xl overflow-hidden" style={{ aspectRatio: "16/9", background: "#111" }}>
            <img src={featured.image} alt={featured.title} className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col justify-center">
            <span className="inline-block mb-3 px-3 py-1 rounded-full text-xs font-semibold text-black bg-white w-fit">{featured.category}</span>
            <h2 className="text-white text-3xl font-bold leading-tight mb-4" style={{ fontFamily: "var(--font-outfit)" }}>
              {featured.title}
            </h2>
            <p className="text-white/50 leading-relaxed mb-6">{featured.excerpt}</p>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-white/35 text-sm"><Calendar size={13} />{featured.date}</span>
              <Link href={`/nouvelles/${featured.id}`} className="flex items-center gap-1.5 text-sm font-semibold text-white hover:text-white/70 transition-colors">
                Lire <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Rest */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rest.map(item => (
            <Link key={item.id} href={`/nouvelles/${item.id}`} className="group block">
              <div className="rounded-xl overflow-hidden mb-4" style={{ aspectRatio: "16/9", background: "#111" }}>
                <img src={item.image} alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <span className="text-white/35 text-[10px] uppercase tracking-widest">{item.category}</span>
              <h3 className="text-white font-semibold mt-1 mb-2 line-clamp-2 group-hover:text-white/70 transition-colors">
                {item.title}
              </h3>
              <p className="text-white/40 text-sm line-clamp-2">{item.excerpt}</p>
              <p className="text-white/25 text-xs mt-2 flex items-center gap-1"><Calendar size={10} />{item.date}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
