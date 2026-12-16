import { defaultHeroSlides, type HeroSlide } from "./heroData";

const KEY = "lvr_hero_slides";

export function getHeroSlides(): HeroSlide[] {
  if (typeof window === "undefined") return defaultHeroSlides;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : defaultHeroSlides;
  } catch { return defaultHeroSlides; }
}

function save(list: HeroSlide[]) {
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(list));
}

export function getActiveHeroSlides(): HeroSlide[] {
  return getHeroSlides()
    .filter(s => s.active)
    .sort((a, b) => a.order - b.order);
}

export function addHeroSlide(slide: Omit<HeroSlide, "id" | "order">): HeroSlide {
  const list = getHeroSlides();
  const maxOrder = list.reduce((m, s) => Math.max(m, s.order), 0);
  const newSlide: HeroSlide = { ...slide, id: `h${Date.now()}`, order: maxOrder + 1 };
  save([...list, newSlide]);
  return newSlide;
}

export function updateHeroSlide(id: string, data: Partial<HeroSlide>): void {
  save(getHeroSlides().map(s => s.id === id ? { ...s, ...data } : s));
}

export function deleteHeroSlide(id: string): void {
  save(getHeroSlides().filter(s => s.id !== id));
}

export function reorderHeroSlides(id: string, direction: "up" | "down"): void {
  const list = [...getHeroSlides()].sort((a, b) => a.order - b.order);
  const idx  = list.findIndex(s => s.id === id);
  const swap = direction === "up" ? idx - 1 : idx + 1;
  if (swap < 0 || swap >= list.length) return;
  [list[idx].order, list[swap].order] = [list[swap].order, list[idx].order];
  save(list);
}

export function resetHeroToDefault(): void {
  if (typeof window !== "undefined") localStorage.removeItem(KEY);
}
