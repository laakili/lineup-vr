/* ── Types ─────────────────────────────────────────────────────────── */

export type IconKey =
  | "video" | "camera" | "film" | "drone" | "globe"
  | "vr" | "ar" | "motion" | "cube" | "twin"
  | "ai" | "mobile" | "exhibition" | "touchscreen" | "headset" | "tour";

export interface ServiceItemData {
  id: string;
  label: string;
  image: string;
  iconKey: IconKey;
  description: string;
  features: string[];
  youtubeId: string;
}

export interface CategoryData {
  id: string;
  title: string;
  items: ServiceItemData[];
}

/* ── Icon SVG paths (keyed) ────────────────────────────────────────── */

export const ICON_PATHS: Record<IconKey, string> = {
  video:       "M8 12a4 4 0 0 0-4 4v16a4 4 0 0 0 4 4h24a4 4 0 0 0 4-4V28l8 6V14l-8 6V16a4 4 0 0 0-4-4H8z",
  camera:      "M18 8l-3 4H6a4 4 0 0 0-4 4v20a4 4 0 0 0 4 4h36a4 4 0 0 0 4-4V16a4 4 0 0 0-4-4H33l-3-4H18zm6 8a10 10 0 1 1 0 20A10 10 0 0 1 24 16zm0 4a6 6 0 1 0 0 12A6 6 0 0 0 24 20z",
  film:        "M6 10h36v28H6V10zm4 4v20h28V14H10zm6 3l14 7-14 7V17z",
  drone:       "M24 18a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 8h8v4l-6 6H4V12a4 4 0 0 1 4-4zm24 0h8a4 4 0 0 1 4 4v6h-6l-6-6V8zM4 26h6l6 6v4H8a4 4 0 0 1-4-4v-6zm36 0v6a4 4 0 0 1-4 4h-8v-4l6-6h6z",
  globe:       "M24 4C13 4 4 13 4 24s9 20 20 20 20-9 20-20S35 4 24 4zm0 4c1.8 0 4.5 2.8 6.3 8H17.7C19.5 10.8 22.2 8 24 8zm-8.4 2a28 28 0 0 0-3.5 6H7.4A16.1 16.1 0 0 1 15.6 10zm16.8 0a16.1 16.1 0 0 1 8.2 6h-4.7a28 28 0 0 0-3.5-6zM6.1 20h5.5c-.3 1.3-.6 2.6-.6 4s.2 2.7.6 4H6.1a16 16 0 0 1 0-8zm7.7 0h20.4c.4 1.3.6 2.6.6 4s-.2 2.7-.6 4H13.8a18 18 0 0 1-.6-4c0-1.4.2-2.7.6-4zm22.7 0h5.5a16 16 0 0 1 0 8h-5.5c.4-1.3.6-2.6.6-4s-.2-2.7-.6-4zM7.4 32h4.7a28 28 0 0 0 3.5 6A16.1 16.1 0 0 1 7.4 32zm13.3 0h6.6c-1.8 5.2-3.3 8-4.3 8s-1.5-2.8-3.3-8zm10 0h4.7a16.1 16.1 0 0 1-8.2 6 28 28 0 0 0 3.5-6z",
  vr:          "M4 18a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-8l-4 4-4-4H8a4 4 0 0 1-4-4V18zm4 0v12h32V18H8zm6 3a5 5 0 1 1 0 6 3 3 0 0 0-3-3 5 5 0 0 1 3-3zm20 0a5 5 0 0 1 3 3 3 3 0 0 0-3 3 5 5 0 1 1 0-6zm-10 1a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  ar:          "M6 6h10v4H10v6H6V6zm26 0h10v10h-4v-6h-6V6zM6 32h4v6h6v4H6V32zm32 6h-6v4h10V32h-4v6zM24 12l12 6v12l-12 6-12-6V18l12-6zm0 4.5L15 21v6l9 4.5 9-4.5v-6l-9-4.5z",
  motion:      "M24 4l6 10h-4v8l8-4 2 4-10 5v7h-4v-7L12 22l2-4 8 4v-8h-4L24 4zM8 30a6 6 0 1 1 0 12A6 6 0 0 1 8 30zm32 0a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm-16 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8z",
  cube:        "M24 4l18 10v20L24 44 6 34V14L24 4zm0 4.5L10 17v14l14 7.5 14-7.5V17L24 8.5zm0 4l10 5.5v11L24 34l-10-5V18l10-5.5zm0 4L18 22v7l6 3 6-3v-7l-6-3.5z",
  twin:        "M10 8h28a2 2 0 0 1 2 2v28a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2zm2 4v20h8V12H12zm12 0v20h8V12H24zm12 0v20h4V12h-4zM12 36v4h4v-4h-4zm8 0v4h4v-4h-4zm8 0v4h4v-4h-4zm8 0v4h4v-4h-4z",
  ai:          "M24 6a6 6 0 0 1 6 6h4a4 4 0 0 1 4 4v4a6 6 0 0 1 0 8v4a4 4 0 0 1-4 4h-4a6 6 0 0 1-12 0h-4a4 4 0 0 1-4-4v-4a6 6 0 0 1 0-8v-4a4 4 0 0 1 4-4h4a6 6 0 0 1 6-6zm0 4a2 2 0 0 0-2 2v2H16v16h16V14h-6v-2a2 2 0 0 0-2-2zm-4 10h8v2h-8v-2zm0 5h8v2h-8v-2z",
  mobile:      "M16 4h16a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zm0 4v32h16V8H16zm8 26a2 2 0 1 1 0 4 2 2 0 0 1 0-4z",
  exhibition:  "M24 4a8 8 0 1 1 0 16A8 8 0 0 1 24 4zm0 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm-8 16h16c3.3 0 6 2.7 6 6v14H10V30c0-3.3 2.7-6 6-6zm0 4a2 2 0 0 0-2 2v10h20V30a2 2 0 0 0-2-2H16z",
  touchscreen: "M8 6h32a2 2 0 0 1 2 2v28a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm2 4v24h28V10H10zm10 32h8v2h-8v-2zm-2 2h12v2H18v-2zM24 16a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  headset:     "M4 18a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-8l-4 4-4-4H8a4 4 0 0 1-4-4V18zm4 0v12h32V18H8zm6 2a6 6 0 1 1 0 8 4 4 0 0 0-4-4 6 6 0 0 1 4-4zm20 0a6 6 0 0 1 4 4 4 4 0 0 0-4 4 6 6 0 1 1 0-8zm-10 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  tour:        "M6 10h36v4H6v-4zm0 8h36v4H6v-4zm0 8h36v4H6v-4zm0 8h24v4H6v-4zm28 0h8l-4 6-4-6z",
};

export const ICON_LABELS: Record<IconKey, string> = {
  video: "Vidéo", camera: "Caméra", film: "Film", drone: "Drone",
  globe: "Globe 360°", vr: "VR Casque", ar: "Réalité augmentée",
  motion: "Motion", cube: "3D Cube", twin: "Digital Twin",
  ai: "IA", mobile: "Mobile", exhibition: "Exhibition",
  touchscreen: "Écran tactile", headset: "Headset", tour: "Tour",
};

/* ── Defaults ──────────────────────────────────────────────────────── */

const DEFAULT_CATEGORIES: CategoryData[] = [
  {
    id: "cat-1",
    title: "Créations 360° & Vidéo :",
    items: [
      { id: "s1", label: "360° VIDEO", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80", iconKey: "video", description: "Production de vidéos immersives 360° pour une expérience visuelle totale. Captation multi-caméras, assemblage et post-production avancée.", features: ["Résolution 5.7K – 8K", "Son spatial 360°", "Compatible YouTube VR", "Livraison en 5 jours"], youtubeId: "ZG4vvVI5LpE" },
      { id: "s2", label: "360° PHOTOGRAPHY", image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=600&q=80", iconKey: "camera", description: "Captation de panoramas équirectangulaires haute résolution pour des expériences de navigation immersive inégalées.", features: ["Résolution 12K–16K", "HDR & retouche inclus", "Format VR ready", "Livraison en 48h"], youtubeId: "ounl4g6Hlrk" },
      { id: "s3", label: "PRODUCTION AUDIOVISUELLE", image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&q=80", iconKey: "film", description: "Production vidéo professionnelle : films institutionnels, reportages, clips et documentaires avec équipe technique complète.", features: ["Caméras cinema 4K/8K", "Éclairage professionnel", "Montage & étalonnage", "Musique & son"], youtubeId: "h6kzk_yBWTQ" },
      { id: "s4", label: "CAPTATION DRONE 4K", image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600&q=80", iconKey: "drone", description: "Prises de vue aériennes en 4K avec drones professionnels. Autorisations de vol, plans cinématiques et couverture de grands espaces.", features: ["Résolution 4K/6K", "Stabilisation gyro", "Autorisations incluses", "Pilotes certifiés"], youtubeId: "RdZWmF71hGc" },
    ],
  },
  {
    id: "cat-2",
    title: "Expériences immersives :",
    items: [
      { id: "s5", label: "VISITES VIRTUELLES 360°", image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=600&q=80", iconKey: "globe", description: "Créez des visites interactives navigables pour hôtels, musées, agences immobilières et entreprises.", features: ["Navigation fluide", "Points d'intérêt", "Intégration web", "Compatible mobile & VR"], youtubeId: "oLpkhB80VfU" },
      { id: "s6", label: "RÉALITÉ VIRTUELLE", image: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=600&q=80", iconKey: "vr", description: "Développement d'expériences VR sur mesure pour Meta Quest, PSVR et PC VR. Formation, simulation et entertainment.", features: ["Meta Quest 2/3/Pro", "Temps réel Unity/Unreal", "Multi-utilisateurs", "Support technique"], youtubeId: "k1T8EHuH_E8" },
      { id: "s7", label: "RÉALITÉ AUGMENTÉE", image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&q=80", iconKey: "ar", description: "Solutions AR pour smartphones et lunettes connectées : visualisation produit, navigation indoor, maintenance guidée.", features: ["ARKit / ARCore", "Web AR (marker-less)", "Lunettes AR", "SDK sur mesure"], youtubeId: "WxzcD04is3M" },
      { id: "s8", label: "MOTION GRAPHICS", image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80", iconKey: "motion", description: "Animation 2D/3D, générique, identité visuelle animée, infographies dynamiques et habillage graphique.", features: ["After Effects / Cinema 4D", "Animation logo", "Infographies animées", "Format multi-supports"], youtubeId: "n5g1sVHVgJA" },
    ],
  },
  {
    id: "cat-3",
    title: "Technologies avancées :",
    items: [
      { id: "s9", label: "MODÉLISATION 3D", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80", iconKey: "cube", description: "Création de modèles 3D photoréalistes de bâtiments, produits et environnements. Scan 3D et reconstruction volumétrique.", features: ["Scan LiDAR / photogrammétrie", "Rendu temps réel", "BIM compatible", "Export FBX/OBJ/glTF"], youtubeId: "sKe_XMBG0LQ" },
      { id: "s10", label: "DIGITAL TWINS", image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80", iconKey: "twin", description: "Jumeaux numériques de vos infrastructures : simulation en temps réel, monitoring IoT et visualisation de données live.", features: ["Intégration IoT", "Simulation temps réel", "Dashboard 3D", "API data live"], youtubeId: "3mNOoNJ_5r0" },
      { id: "s11", label: "INTELLIGENCE ARTIFICIELLE", image: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=600&q=80", iconKey: "ai", description: "Intégration de l'IA dans vos projets : génération de contenu, analyse d'images, chatbots et automatisation.", features: ["Génération d'images IA", "Traitement vidéo auto", "Chatbot multilingue", "API OpenAI / Mistral"], youtubeId: "aircAruvnKk" },
      { id: "s12", label: "APPLICATIONS", image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&q=80", iconKey: "mobile", description: "Développement d'applications mobiles et web sur mesure pour iOS, Android et web. UX immersive et intégration de contenus 360°.", features: ["iOS & Android natif", "Progressive Web App", "Contenu 360° intégré", "Maintenance incluse"], youtubeId: "3pq0CEvDcRk" },
    ],
  },
  {
    id: "cat-4",
    title: "Installations & Expériences :",
    items: [
      { id: "s13", label: "EXHIBITION INSTALLATIONS", image: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=600&q=80", iconKey: "exhibition", description: "Conception et déploiement d'installations immersives pour musées, salons et événements grand public.", features: ["Projection mapping", "Installation multi-écrans", "Interactivité capteurs", "Clé en main"], youtubeId: "8Fg0_ND_Kv0" },
      { id: "s14", label: "TOUCH SCREENS", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80", iconKey: "touchscreen", description: "Bornes et murs tactiles interactifs pour points de vente, accueil, musées et espaces publics.", features: ["Écrans 4K 55\"–98\"", "Multi-touch 20 points", "CMS intégré", "SAV & maintenance"], youtubeId: "J3cSmYDfkAE" },
      { id: "s15", label: "VR HEADSETS", image: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=600&q=80", iconKey: "headset", description: "Location, vente et configuration de casques VR pour événements et entreprises. Pack clé en main avec contenu prêt.", features: ["Meta Quest 2/3/Pro", "Configuration sur site", "Contenu chargé", "Formation utilisateur"], youtubeId: "VvkGk8oJvdg" },
      { id: "s16", label: "VIRTUAL TOURS", image: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&q=80", iconKey: "tour", description: "Visites guidées interactives pour l'immobilier, l'hôtellerie et le tourisme. Navigation libre ou accompagnée.", features: ["Navigation libre / guidée", "Audio narration", "Intégration Google Maps", "Stats de visite"], youtubeId: "MLpWrANjFbI" },
    ],
  },
];

const LS_KEY = "lineup_services_v1";

/* ── CRUD ──────────────────────────────────────────────────────────── */

export function getServicesCategories(): CategoryData[] {
  if (typeof window === "undefined") return DEFAULT_CATEGORIES;
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as CategoryData[]) : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveServicesCategories(cats: CategoryData[]): void {
  localStorage.setItem(LS_KEY, JSON.stringify(cats));
}

export function genSvcId(): string {
  return `svc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
