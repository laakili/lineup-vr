const KEY = "lineup_pages";

export interface VideoItem {
  id: string;
  title: string;
  place: string;
  duration: string;
  quality: string;
  youtubeId: string;
  thumbnail: string;
}

export interface PhotoItem {
  id: string;
  title: string;
  place: string;
  res: string;
  thumb: string;
}

export interface GalerieAlbum {
  id: string;
  name: string;
  count: number;
  cover: string;
  tag: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  desc: string;
  price: string;
  highlight: boolean;
}

export interface TarifPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  desc: string;
  highlight: boolean;
}

export interface PageHero {
  title: string;
  subtitle: string;
  badge: string;
}

export interface PagesData {
  videos:   { hero: PageHero; items: VideoItem[] };
  photos:   { hero: PageHero; items: PhotoItem[] };
  galerie:  { hero: PageHero; albums: GalerieAlbum[] };
  services: { hero: PageHero; items: ServiceItem[] };
  tarifs:   { hero: PageHero; plans: TarifPlan[] };
}

const DEFAULT: PagesData = {
  videos: {
    hero: { title: "Vidéos 4K & 360°", subtitle: "Explorez le monde entier en vidéo immersive haute résolution.", badge: "Vidéothèque immersive" },
    items: [
      { id: "1", title: "Survol des Alpes en 4K 360°", place: "Alpes, Suisse", duration: "8:24", quality: "4K 360°", youtubeId: "", thumbnail: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80" },
      { id: "2", title: "Désert du Sahara — Coucher de soleil", place: "Maroc", duration: "6:12", quality: "4K 360°", youtubeId: "", thumbnail: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80" },
    ],
  },
  photos: {
    hero: { title: "Photos 360°", subtitle: "Des panoramas équirectangulaires ultra haute résolution.", badge: "Photographie immersive" },
    items: [
      { id: "1", title: "Sommet du Mont-Blanc", place: "Alpes, France", res: "12K", thumb: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80" },
      { id: "2", title: "Dunes de l'Erg Chebbi", place: "Merzouga, Maroc", res: "8K", thumb: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80" },
    ],
  },
  galerie: {
    hero: { title: "Photogallery", subtitle: "Parcourez notre bibliothèque de +1 200 photos.", badge: "Collection complète" },
    albums: [
      { id: "1", name: "Maroc Sauvage", count: 48, cover: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80", tag: "Nouveau" },
      { id: "2", name: "Asie du Sud-Est", count: 124, cover: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80", tag: "" },
    ],
  },
  services: {
    hero: { title: "Our Services", subtitle: "De la captation à la diffusion finale.", badge: "Nos prestations" },
    items: [
      { id: "1", title: "Photographie 360°", desc: "Captation professionnelle en ultra haute résolution.", price: "À partir de 350€", highlight: false },
      { id: "2", title: "Vidéo 4K / 360°", desc: "Production vidéo immersive 4K et 8K.", price: "À partir de 800€", highlight: true },
    ],
  },
  tarifs: {
    hero: { title: "Nos Tarifs", subtitle: "Des formules claires, sans surprise.", badge: "Tarifs transparents" },
    plans: [
      { id: "1", name: "Starter", price: "350", period: "/ session", desc: "Idéal pour une première expérience.", highlight: false },
      { id: "2", name: "Pro", price: "890", period: "/ projet", desc: "Pour les professionnels.", highlight: true },
      { id: "3", name: "Enterprise", price: "Sur devis", period: "", desc: "Solutions complètes sur mesure.", highlight: false },
    ],
  },
};

function load(): PagesData {
  if (typeof window === "undefined") return DEFAULT;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT;
  } catch { return DEFAULT; }
}

function save(data: PagesData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function getPagesData(): PagesData { return load(); }

export function updatePageHero(page: keyof PagesData, hero: PageHero) {
  const data = load();
  (data[page] as any).hero = hero;
  save(data);
}

export function updateVideoItem(item: VideoItem) {
  const data = load();
  const idx = data.videos.items.findIndex(v => v.id === item.id);
  if (idx >= 0) data.videos.items[idx] = item;
  else data.videos.items.push(item);
  save(data);
}

export function deleteVideoItem(id: string) {
  const data = load();
  data.videos.items = data.videos.items.filter(v => v.id !== id);
  save(data);
}

export function updatePhotoItem(item: PhotoItem) {
  const data = load();
  const idx = data.photos.items.findIndex(p => p.id === item.id);
  if (idx >= 0) data.photos.items[idx] = item;
  else data.photos.items.push(item);
  save(data);
}

export function deletePhotoItem(id: string) {
  const data = load();
  data.photos.items = data.photos.items.filter(p => p.id !== id);
  save(data);
}

export function updateAlbum(album: GalerieAlbum) {
  const data = load();
  const idx = data.galerie.albums.findIndex(a => a.id === album.id);
  if (idx >= 0) data.galerie.albums[idx] = album;
  else data.galerie.albums.push(album);
  save(data);
}

export function deleteAlbum(id: string) {
  const data = load();
  data.galerie.albums = data.galerie.albums.filter(a => a.id !== id);
  save(data);
}

export function updateServiceItem(item: ServiceItem) {
  const data = load();
  const idx = data.services.items.findIndex(s => s.id === item.id);
  if (idx >= 0) data.services.items[idx] = item;
  else data.services.items.push(item);
  save(data);
}

export function deleteServiceItem(id: string) {
  const data = load();
  data.services.items = data.services.items.filter(s => s.id !== id);
  save(data);
}

export function updateTarifPlan(plan: TarifPlan) {
  const data = load();
  const idx = data.tarifs.plans.findIndex(p => p.id === plan.id);
  if (idx >= 0) data.tarifs.plans[idx] = plan;
  else data.tarifs.plans.push(plan);
  save(data);
}

export function deleteTarifPlan(id: string) {
  const data = load();
  data.tarifs.plans = data.tarifs.plans.filter(p => p.id !== id);
  save(data);
}

export function genId() { return Date.now().toString(36); }
