// Synchronise les vidéos de la table `videos` avec YouTube :
// miniature, titre, durée et description (bloc « article »).
// Usage : node scripts/sync-youtube.mjs            (toutes les vidéos)
//         node scripts/sync-youtube.mjs --dry-run  (affiche sans écrire)
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";

const env = Object.fromEntries(
  fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n").filter(l => l.includes("=") && !l.trim().startsWith("#"))
    .map(l => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
);
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const dryRun = process.argv.includes("--dry-run");

async function fetchYouTube(id) {
  const res = await fetch(`https://www.youtube.com/watch?v=${id}&hl=fr`, {
    headers: { "Accept-Language": "fr-FR,fr;q=0.9", "User-Agent": "Mozilla/5.0" },
  });
  const html = await res.text();
  const m = html.match(/var ytInitialPlayerResponse = (\{.+?\});(?:var|<\/script>)/s);
  if (!m) throw new Error("données YouTube introuvables");
  const d = JSON.parse(m[1]).videoDetails;
  if (!d) throw new Error("vidéo indisponible");
  return d;
}

async function bestThumbnail(id) {
  for (const q of ["maxresdefault", "sddefault", "hqdefault"]) {
    const url = `https://i.ytimg.com/vi/${id}/${q}.jpg`;
    if ((await fetch(url, { method: "HEAD" })).ok) return url;
  }
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

function formatDuration(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** Garde le texte de la description, retire hashtags et listes de mots-clés. */
function descriptionToParagraphs(desc = "") {
  return desc.split("\n").map(l => l.trim()).filter(l => {
    if (!l) return false;
    if (/^(#\S+\s*)+$/.test(l)) return false;                 // ligne de hashtags
    if (/^[📍📌🎥🌍]/u.test(l)) return false;                    // lieu / format, déjà affichés
    if ((l.match(/,/g) ?? []).length >= 5 && !/[.!?]/.test(l)) return false; // mots-clés SEO
    return true;
  }).map(l => l.replace(/(\s#\S+)+\s*$/, "").trim()).filter(Boolean);
}

const { data: videos, error } = await supabase.from("videos").select("*");
if (error) throw error;

for (const v of videos) {
  if (!v.youtube_id) { console.log(`– ${v.id} « ${v.title} » : pas d'ID YouTube, ignorée`); continue; }
  try {
    const d = await fetchYouTube(v.youtube_id);
    const update = {
      title:     d.title.trim(),
      duration:  formatDuration(+d.lengthSeconds || 0),
      thumbnail: await bestThumbnail(v.youtube_id),
      article:   { title: "", paragraphs: descriptionToParagraphs(d.shortDescription), images: v.article?.images ?? [] },
    };
    if (dryRun) { console.log(v.id, JSON.stringify(update, null, 1)); continue; }
    const { data, error } = await supabase.from("videos").update(update).eq("id", v.id).select("id");
    if (error) throw error;
    if (!data?.length) throw new Error("mise à jour refusée (droits RLS ?)");
    console.log(`✓ ${v.id} → ${update.title}`);
  } catch (e) {
    console.log(`✗ ${v.id} « ${v.title} » : ${e.message}`);
  }
}
