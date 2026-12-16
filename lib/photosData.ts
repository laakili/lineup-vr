import { supabase, uploadToStorage, deleteFromStorage } from "./supabase";

export type MarkerType = "info" | "link" | "arrow" | "pin" | "text" | "hotspot" | "waypoint";

export interface ArticleImage {
  url:      string;
  caption?: string;
}

export interface Article {
  title:      string;
  paragraphs: string[];
  images:     ArticleImage[];
}

export interface PsvMarker {
  id:             string;
  yaw:            number;
  pitch:          number;
  type:           MarkerType;
  title:          string;
  content?:       string;
  linkedSceneId?: string;
  waypointIndex?: number;
  pinColor?:      string;
}

export interface PhotoEntry {
  id:          string;
  title:       string;
  place:       string;
  resolution:  string;
  thumbnail:   string;
  panoramaUrl: string;
  description: string;
  trackUrl?:   string;
  year?:       number;
  coords?:     { lat: number; lng: number };
  tags?:       string[];
  markers?:    PsvMarker[];
  article?:    Article;
}

/* ── DB row → TypeScript ── */
function rowToPhoto(row: Record<string, unknown>): PhotoEntry {
  return {
    id:          row.id          as string,
    title:       row.title       as string,
    place:       row.place       as string,
    resolution:  row.resolution  as string,
    thumbnail:   row.thumbnail   as string,
    panoramaUrl: (row.panorama_url as string) ?? "",
    description: row.description as string,
    trackUrl:    (row.track_url   as string) ?? undefined,
    year:        (row.year        as number)  ?? undefined,
    coords:      (row.coords      as { lat: number; lng: number }) ?? undefined,
    tags:        (row.tags        as string[]) ?? [],
    markers:     (row.markers     as PsvMarker[]) ?? [],
    article:     (row.article     as Article) ?? undefined,
  };
}

/* ── TypeScript → DB row ── */
function photoToRow(p: PhotoEntry): Record<string, unknown> {
  return {
    id:          p.id,
    title:       p.title,
    place:       p.place,
    resolution:  p.resolution,
    thumbnail:   p.thumbnail,
    panorama_url: p.panoramaUrl,
    description: p.description,
    track_url:   p.trackUrl ?? null,
    year:        p.year ?? null,
    coords:      p.coords ?? null,
    tags:        p.tags ?? [],
    markers:     p.markers ?? [],
    article:     p.article ?? null,
  };
}

/* ── CRUD ── */

export async function getPhotos(): Promise<PhotoEntry[]> {
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) { console.error("getPhotos:", error.message); return []; }
  return (data ?? []).map(rowToPhoto);
}

/**
 * Insert or update a photo. base64 data: URLs for panoramaUrl, thumbnail,
 * and trackUrl are automatically uploaded to Supabase Storage first.
 */
export async function upsertPhoto(p: PhotoEntry): Promise<void> {
  const id      = p.id || genPhotoId();
  const stored  = { ...p, id };

  if (stored.panoramaUrl.startsWith("data:"))
    stored.panoramaUrl = await uploadToStorage(`panoramas/${id}`, stored.panoramaUrl);

  if ((stored.thumbnail ?? "").startsWith("data:"))
    stored.thumbnail = await uploadToStorage(`thumbnails/photo-${id}`, stored.thumbnail);

  if ((stored.trackUrl ?? "").startsWith("data:"))
    stored.trackUrl = await uploadToStorage(`tracks/${id}`, stored.trackUrl!);

  const { error } = await supabase.from("photos").upsert(photoToRow(stored));
  if (error) throw new Error(`upsertPhoto: ${error.message}`);
}

export async function deletePhoto(id: string): Promise<void> {
  await deleteFromStorage(
    `panoramas/${id}`,
    `thumbnails/photo-${id}`,
    `tracks/${id}`,
  );
  const { error } = await supabase.from("photos").delete().eq("id", id);
  if (error) throw new Error(`deletePhoto: ${error.message}`);
}

/**
 * No-op: all URLs are now direct Supabase Storage public URLs.
 * Kept for backward compatibility with places that import it.
 */
export async function resolvePhotoMedia(p: PhotoEntry): Promise<PhotoEntry> {
  return p;
}

export function genPhotoId() { return Date.now().toString(36); }
export function genMarkerId() { return `m_${Date.now().toString(36)}`; }
