import { supabase, uploadToStorage, deleteFromStorage } from "./supabase";

export interface ArticleImage {
  url:      string;
  caption?: string;
}

export interface Article {
  title:      string;
  paragraphs: string[];
  images:     ArticleImage[];
}

export type VideoType = "drone4k" | "360";

export interface VideoEntry {
  id:         string;
  youtubeId:  string;
  title:      string;
  place:      string;
  duration:   string;
  quality:    string;
  thumbnail:  string;
  videoType?: VideoType;
  year?:      number;
  coords?:    { lat: number; lng: number };
  article?:   Article;
}

/* ── DB row → TypeScript ── */
function rowToVideo(row: Record<string, unknown>): VideoEntry {
  return {
    id:        row.id         as string,
    youtubeId: (row.youtube_id as string) ?? "",
    title:     row.title      as string,
    place:     row.place      as string,
    duration:  row.duration   as string,
    quality:   row.quality    as string,
    thumbnail: row.thumbnail  as string,
    videoType: (row.video_type as VideoType) ?? undefined,
    year:      (row.year      as number)     ?? undefined,
    coords:    (row.coords    as { lat: number; lng: number }) ?? undefined,
    article:   (row.article   as Article)    ?? undefined,
  };
}

/* ── TypeScript → DB row ── */
function videoToRow(v: VideoEntry): Record<string, unknown> {
  return {
    id:         v.id,
    youtube_id: v.youtubeId,
    title:      v.title,
    place:      v.place,
    duration:   v.duration,
    quality:    v.quality,
    thumbnail:  v.thumbnail,
    video_type: v.videoType ?? null,
    year:       v.year      ?? null,
    coords:     v.coords    ?? null,
    article:    v.article   ?? null,
  };
}

/* ── CRUD ── */

export async function getVideos(): Promise<VideoEntry[]> {
  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) { console.error("getVideos:", error.message); return []; }
  return (data ?? []).map(rowToVideo);
}

export async function upsertVideo(v: VideoEntry): Promise<void> {
  const id     = v.id || genVideoId();
  const stored = { ...v, id };

  if ((stored.thumbnail ?? "").startsWith("data:"))
    stored.thumbnail = await uploadToStorage(`thumbnails/video-${id}`, stored.thumbnail);

  const { error } = await supabase.from("videos").upsert(videoToRow(stored));
  if (error) throw new Error(`upsertVideo: ${error.message}`);
}

export async function deleteVideo(id: string): Promise<void> {
  await deleteFromStorage(`thumbnails/video-${id}`);
  const { error } = await supabase.from("videos").delete().eq("id", id);
  if (error) throw new Error(`deleteVideo: ${error.message}`);
}

export function genVideoId() { return Date.now().toString(36); }
