import { panoramas as BASE, type Panorama } from "./data";

const KEY = "lvr_panoramas";

export function getAllPanoramas(): Panorama[] {
  if (typeof window === "undefined") return BASE;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : BASE;
  } catch { return BASE; }
}

export function savePanoramas(list: Panorama[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function addPanorama(pano: Omit<Panorama, "id">): Panorama {
  const list = getAllPanoramas();
  const newPano: Panorama = { ...pano, id: String(Date.now()) };
  savePanoramas([...list, newPano]);
  return newPano;
}

export function updatePanorama(id: string, data: Partial<Panorama>): void {
  const list = getAllPanoramas();
  savePanoramas(list.map(p => p.id === id ? { ...p, ...data } : p));
}

export function deletePanorama(id: string): void {
  savePanoramas(getAllPanoramas().filter(p => p.id !== id));
}

export function getPanorama(id: string): Panorama | undefined {
  return getAllPanoramas().find(p => p.id === id);
}

export function resetToDefault(): void {
  if (typeof window !== "undefined") localStorage.removeItem(KEY);
}
