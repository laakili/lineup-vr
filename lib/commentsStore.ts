import { supabase } from "./supabase";

export type CommentStatus = "pending" | "approved" | "rejected";
export type OrderStatus   = "new" | "contacted" | "in_progress" | "completed" | "cancelled";

/* ── Types ── */

export interface VideoComment {
  id:         string;
  videoId:    string;
  videoTitle: string;
  name:       string;
  email:      string;
  rating:     number;
  text:       string;
  date:       string;
  status:     CommentStatus;
}

export interface VideoOrder {
  id:         string;
  videoId:    string;
  videoTitle: string;
  name:       string;
  email:      string;
  phone:      string;
  format:     string;
  usage:      string;
  message:    string;
  date:       string;
  status:     OrderStatus;
}

export interface PhotoComment {
  id:         string;
  photoId:    string;
  photoTitle: string;
  name:       string;
  email:      string;
  rating:     number;
  text:       string;
  date:       string;
  status:     CommentStatus;
}

export interface PhotoOrder {
  id:         string;
  photoId:    string;
  photoTitle: string;
  name:       string;
  email:      string;
  phone:      string;
  format:     string;
  usage:      string;
  message:    string;
  date:       string;
  status:     OrderStatus;
}

/* ── Row mappers ── */

function rowToVideoComment(r: Record<string, unknown>): VideoComment {
  return {
    id: r.id as string, videoId: r.video_id as string, videoTitle: r.video_title as string,
    name: r.name as string, email: r.email as string, rating: r.rating as number,
    text: r.text as string, date: r.created_at as string, status: r.status as CommentStatus,
  };
}

function rowToPhotoComment(r: Record<string, unknown>): PhotoComment {
  return {
    id: r.id as string, photoId: r.photo_id as string, photoTitle: r.photo_title as string,
    name: r.name as string, email: r.email as string, rating: r.rating as number,
    text: r.text as string, date: r.created_at as string, status: r.status as CommentStatus,
  };
}

function rowToVideoOrder(r: Record<string, unknown>): VideoOrder {
  return {
    id: r.id as string, videoId: r.video_id as string, videoTitle: r.video_title as string,
    name: r.name as string, email: r.email as string, phone: r.phone as string,
    format: r.format as string, usage: r.usage as string, message: (r.message as string) ?? "",
    date: r.created_at as string, status: r.status as OrderStatus,
  };
}

function rowToPhotoOrder(r: Record<string, unknown>): PhotoOrder {
  return {
    id: r.id as string, photoId: r.photo_id as string, photoTitle: r.photo_title as string,
    name: r.name as string, email: r.email as string, phone: r.phone as string,
    format: r.format as string, usage: r.usage as string, message: (r.message as string) ?? "",
    date: r.created_at as string, status: r.status as OrderStatus,
  };
}

/* ── Video Comments ── */

export async function getComments(): Promise<VideoComment[]> {
  const { data, error } = await supabase
    .from("video_comments").select("*").order("created_at", { ascending: false });
  if (error) { console.error("getComments:", error.message); return []; }
  return (data ?? []).map(rowToVideoComment);
}

export async function saveComment(c: Omit<VideoComment, "id" | "date" | "status">): Promise<VideoComment> {
  const id   = Date.now().toString(36);
  const row  = {
    id, video_id: c.videoId, video_title: c.videoTitle,
    name: c.name, email: c.email, rating: c.rating, text: c.text, status: "pending",
  };
  const { data, error } = await supabase.from("video_comments").insert(row).select().single();
  if (error) throw new Error(`saveComment: ${error.message}`);
  return rowToVideoComment(data);
}

export async function updateCommentStatus(id: string, status: CommentStatus): Promise<void> {
  const { error } = await supabase.from("video_comments").update({ status }).eq("id", id);
  if (error) throw new Error(`updateCommentStatus: ${error.message}`);
}

export async function deleteComment(id: string): Promise<void> {
  const { error } = await supabase.from("video_comments").delete().eq("id", id);
  if (error) throw new Error(`deleteComment: ${error.message}`);
}

/* ── Photo Comments ── */

export async function getPhotoComments(): Promise<PhotoComment[]> {
  const { data, error } = await supabase
    .from("photo_comments").select("*").order("created_at", { ascending: false });
  if (error) { console.error("getPhotoComments:", error.message); return []; }
  return (data ?? []).map(rowToPhotoComment);
}

export async function savePhotoComment(c: Omit<PhotoComment, "id" | "date" | "status">): Promise<PhotoComment> {
  const id  = Date.now().toString(36);
  const row = {
    id, photo_id: c.photoId, photo_title: c.photoTitle,
    name: c.name, email: c.email, rating: c.rating, text: c.text, status: "pending",
  };
  const { data, error } = await supabase.from("photo_comments").insert(row).select().single();
  if (error) throw new Error(`savePhotoComment: ${error.message}`);
  return rowToPhotoComment(data);
}

export async function updatePhotoCommentStatus(id: string, status: CommentStatus): Promise<void> {
  const { error } = await supabase.from("photo_comments").update({ status }).eq("id", id);
  if (error) throw new Error(`updatePhotoCommentStatus: ${error.message}`);
}

export async function deletePhotoComment(id: string): Promise<void> {
  const { error } = await supabase.from("photo_comments").delete().eq("id", id);
  if (error) throw new Error(`deletePhotoComment: ${error.message}`);
}

/* ── Video Orders ── */

export async function getOrders(): Promise<VideoOrder[]> {
  const { data, error } = await supabase
    .from("video_orders").select("*").order("created_at", { ascending: false });
  if (error) { console.error("getOrders:", error.message); return []; }
  return (data ?? []).map(rowToVideoOrder);
}

export async function saveOrder(o: Omit<VideoOrder, "id" | "date" | "status">): Promise<VideoOrder> {
  const id  = Date.now().toString(36);
  const row = {
    id, video_id: o.videoId, video_title: o.videoTitle,
    name: o.name, email: o.email, phone: o.phone,
    format: o.format, usage: o.usage, message: o.message, status: "new",
  };
  const { data, error } = await supabase.from("video_orders").insert(row).select().single();
  if (error) throw new Error(`saveOrder: ${error.message}`);
  return rowToVideoOrder(data);
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const { error } = await supabase.from("video_orders").update({ status }).eq("id", id);
  if (error) throw new Error(`updateOrderStatus: ${error.message}`);
}

export async function deleteOrder(id: string): Promise<void> {
  const { error } = await supabase.from("video_orders").delete().eq("id", id);
  if (error) throw new Error(`deleteOrder: ${error.message}`);
}

/* ── Photo Orders ── */

export async function getPhotoOrders(): Promise<PhotoOrder[]> {
  const { data, error } = await supabase
    .from("photo_orders").select("*").order("created_at", { ascending: false });
  if (error) { console.error("getPhotoOrders:", error.message); return []; }
  return (data ?? []).map(rowToPhotoOrder);
}

export async function savePhotoOrder(o: Omit<PhotoOrder, "id" | "date" | "status">): Promise<PhotoOrder> {
  const id  = Date.now().toString(36);
  const row = {
    id, photo_id: o.photoId, photo_title: o.photoTitle,
    name: o.name, email: o.email, phone: o.phone,
    format: o.format, usage: o.usage, message: o.message, status: "new",
  };
  const { data, error } = await supabase.from("photo_orders").insert(row).select().single();
  if (error) throw new Error(`savePhotoOrder: ${error.message}`);
  return rowToPhotoOrder(data);
}

export async function updatePhotoOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const { error } = await supabase.from("photo_orders").update({ status }).eq("id", id);
  if (error) throw new Error(`updatePhotoOrderStatus: ${error.message}`);
}

export async function deletePhotoOrder(id: string): Promise<void> {
  const { error } = await supabase.from("photo_orders").delete().eq("id", id);
  if (error) throw new Error(`deletePhotoOrder: ${error.message}`);
}
