export interface HeroSlide {
  id:        string;
  title:     string;
  subtitle:  string;
  location:  string;
  country:   string;
  continent: string;
  thumbnail: string;
  active:    boolean;
  order:     number;
}

export const defaultHeroSlides: HeroSlide[] = [
  {
    id: "h1",
    title: "Key Biscayne",
    subtitle: "Bord de mer — Miami",
    location: "Key Biscayne",
    country: "États-Unis",
    continent: "Amériques",
    thumbnail: "https://photo-sphere-viewer-data.netlify.app/assets/tour/key-biscayne-1.jpg",
    active: true,
    order: 1,
  },
  {
    id: "h2",
    title: "Key Biscayne II",
    subtitle: "Plage tropicale — Miami",
    location: "Key Biscayne",
    country: "États-Unis",
    continent: "Amériques",
    thumbnail: "https://photo-sphere-viewer-data.netlify.app/assets/tour/key-biscayne-2.jpg",
    active: true,
    order: 2,
  },
  {
    id: "h3",
    title: "Key Biscayne III",
    subtitle: "Mangrove — Miami",
    location: "Key Biscayne",
    country: "États-Unis",
    continent: "Amériques",
    thumbnail: "https://photo-sphere-viewer-data.netlify.app/assets/tour/key-biscayne-3.jpg",
    active: true,
    order: 3,
  },
  {
    id: "h4",
    title: "Key Biscayne IV",
    subtitle: "Coucher de soleil — Miami",
    location: "Key Biscayne",
    country: "États-Unis",
    continent: "Amériques",
    thumbnail: "https://photo-sphere-viewer-data.netlify.app/assets/tour/key-biscayne-4.jpg",
    active: true,
    order: 4,
  },
  {
    id: "h5",
    title: "Observatoire ALMA",
    subtitle: "Désert d'Atacama — Altitude 5000m",
    location: "Atacama",
    country: "Chili",
    continent: "Amériques",
    thumbnail: "https://pannellum.org/images/alma.jpg",
    active: true,
    order: 5,
  },
  {
    id: "h6",
    title: "Cerro Toco",
    subtitle: "Volcan — Atacama",
    location: "Atacama",
    country: "Chili",
    continent: "Amériques",
    thumbnail: "https://pannellum.org/images/cerro-toco-0.jpg",
    active: true,
    order: 6,
  },
  {
    id: "h7",
    title: "Sphère PSV",
    subtitle: "Panorama intérieur — Démo",
    location: "Studio",
    country: "—",
    continent: "Europe",
    thumbnail: "https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg",
    active: false,
    order: 7,
  },
  {
    id: "h8",
    title: "JFK Airport",
    subtitle: "Terminal — New York",
    location: "New York",
    country: "États-Unis",
    continent: "Amériques",
    thumbnail: "https://pannellum.org/images/jfk.jpg",
    active: false,
    order: 8,
  },
];
