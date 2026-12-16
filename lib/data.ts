export interface Panorama {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  country: string;
  continent: string;
  category: string;
  thumbnail: string;
  panoramaUrl?: string;
  views: number;
  year: number;
  featured: boolean;
  new: boolean;
  description: string;
  coords: { lat: number; lng: number };
  tags: string[];
}

export interface Category {
  id: string;
  label: string;
  count: number;
  icon: string;
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  image: string;
  category: string;
}

export const categories: Category[] = [
  { id: "all",        label: "Tout",          count: 24, icon: "🌐" },
  { id: "cities",     label: "Villes",        count: 8,  icon: "🏙️" },
  { id: "nature",     label: "Nature",        count: 6,  icon: "🏔️" },
  { id: "landmarks",  label: "Monuments",     count: 5,  icon: "🏛️" },
  { id: "aerial",     label: "Aérien",        count: 4,  icon: "✈️" },
  { id: "underwater", label: "Sous-marin",    count: 1,  icon: "🌊" },
];

export const panoramas: Panorama[] = [
  {
    id: "1",
    title: "Médina de Fès",
    subtitle: "Bab Boujloud — La Porte Bleue",
    location: "Fès",
    country: "Maroc",
    continent: "Afrique",
    category: "cities",
    thumbnail: "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80",
    views: 124500,
    year: 2024,
    featured: true,
    new: false,
    description: "Explorez la médina millénaire de Fès el-Bali, classée patrimoine mondial de l'UNESCO. Laissez-vous guider à travers les ruelles sinueuses jusqu'à la célèbre Bab Boujloud.",
    coords: { lat: 34.0647, lng: -4.9731 },
    tags: ["UNESCO", "Médina", "Histoire"],
  },
  {
    id: "2",
    title: "Désert de Merzouga",
    subtitle: "Erg Chebbi — Lever de soleil",
    location: "Merzouga",
    country: "Maroc",
    continent: "Afrique",
    category: "nature",
    thumbnail: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80",
    views: 98700,
    year: 2024,
    featured: true,
    new: false,
    description: "Les grandes dunes de sable de l'Erg Chebbi au lever du soleil — une expérience visuelle unique dans le Sahara marocain.",
    coords: { lat: 31.0800, lng: -4.0133 },
    tags: ["Sahara", "Dunes", "Désert"],
  },
  {
    id: "3",
    title: "Chefchaouen",
    subtitle: "La Ville Bleue du Maroc",
    location: "Chefchaouen",
    country: "Maroc",
    continent: "Afrique",
    category: "cities",
    thumbnail: "https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800&q=80",
    views: 87300,
    year: 2024,
    featured: true,
    new: true,
    description: "Perchée dans les montagnes du Rif, Chefchaouen éblouit par ses ruelles peintes en différents tons de bleu.",
    coords: { lat: 35.1688, lng: -5.2636 },
    tags: ["Bleu", "Montagne", "Pittoresque"],
  },
  {
    id: "4",
    title: "Marrakech by Night",
    subtitle: "Jemaa el-Fna — Coucher de soleil",
    location: "Marrakech",
    country: "Maroc",
    continent: "Afrique",
    category: "cities",
    thumbnail: "https://images.unsplash.com/photo-1517821362941-f7f753200fef?w=800&q=80",
    views: 203400,
    year: 2023,
    featured: true,
    new: false,
    description: "La place Jemaa el-Fna au coucher du soleil — conteurs, musiciens gnaoua et fumée des stands de nourriture.",
    coords: { lat: 31.6258, lng: -7.9891 },
    tags: ["Nuit", "Place", "Animation"],
  },
  {
    id: "5",
    title: "Gorges du Todra",
    subtitle: "Canyon calcaire vertigineux",
    location: "Tinghir",
    country: "Maroc",
    continent: "Afrique",
    category: "nature",
    thumbnail: "https://images.unsplash.com/photo-1548695607-9c73430b1b6b?w=800&q=80",
    views: 56200,
    year: 2024,
    featured: false,
    new: true,
    description: "Les gorges du Todra forment un canyon spectaculaire de 300 mètres de hauteur, taillé par des millions d'années d'érosion.",
    coords: { lat: 31.5894, lng: -5.5953 },
    tags: ["Canyon", "Escalade", "Géologie"],
  },
  {
    id: "6",
    title: "Essaouira",
    subtitle: "La Cité des Vents",
    location: "Essaouira",
    country: "Maroc",
    continent: "Afrique",
    category: "cities",
    thumbnail: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&q=80",
    views: 71800,
    year: 2023,
    featured: false,
    new: false,
    description: "Essaouira, port atlantique aux remparts blancs et bleus, classée UNESCO pour son architecture unique influencée par les cultures berbère, arabe et européenne.",
    coords: { lat: 31.5085, lng: -9.7595 },
    tags: ["Atlantique", "Port", "UNESCO"],
  },
  {
    id: "7",
    title: "Aït Benhaddou",
    subtitle: "Ksar fortifié du Drâa",
    location: "Ouarzazate",
    country: "Maroc",
    continent: "Afrique",
    category: "landmarks",
    thumbnail: "https://images.unsplash.com/photo-1563974318767-a4e541af5538?w=800&q=80",
    views: 145200,
    year: 2023,
    featured: true,
    new: false,
    description: "Ce ksar d'argile sur la route des Kasbahs est l'un des plus beaux exemples d'architecture en pisé du Maroc pré-saharien.",
    coords: { lat: 31.0472, lng: -7.1294 },
    tags: ["UNESCO", "Ksar", "Cinéma"],
  },
  {
    id: "8",
    title: "Vallée du Ziz",
    subtitle: "Oasis et palmeraies",
    location: "Errachidia",
    country: "Maroc",
    continent: "Afrique",
    category: "aerial",
    thumbnail: "https://images.unsplash.com/photo-1531761535209-83ea2c7d8177?w=800&q=80",
    views: 42600,
    year: 2024,
    featured: false,
    new: true,
    description: "Vue aérienne de la vallée du Ziz et ses milliers de palmiers dattiers — une oasis serpentant entre les montagnes de l'Atlas.",
    coords: { lat: 31.9314, lng: -4.4249 },
    tags: ["Aérien", "Oasis", "Palmiers"],
  },
  {
    id: "9",
    title: "Hassan II Mosque",
    subtitle: "Casablanca — Vue de nuit",
    location: "Casablanca",
    country: "Maroc",
    continent: "Afrique",
    category: "landmarks",
    thumbnail: "https://images.unsplash.com/photo-1579762715118-a6f1d4b934f1?w=800&q=80",
    views: 189000,
    year: 2023,
    featured: true,
    new: false,
    description: "La mosquée Hassan II, troisième plus grande mosquée du monde, s'élève au bord de l'Atlantique avec son minaret de 210 mètres.",
    coords: { lat: 33.6087, lng: -7.6326 },
    tags: ["Architecture", "Islam", "Atlantique"],
  },
  {
    id: "10",
    title: "Parc National de Toubkal",
    subtitle: "Sommet de l'Atlas — 4167m",
    location: "Toubkal",
    country: "Maroc",
    continent: "Afrique",
    category: "nature",
    thumbnail: "https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800&q=80",
    views: 64400,
    year: 2024,
    featured: false,
    new: true,
    description: "Le Djebel Toubkal, toit de l'Afrique du Nord à 4167 mètres, offre des panoramas exceptionnels sur le Haut Atlas.",
    coords: { lat: 31.0600, lng: -7.9147 },
    tags: ["Randonnée", "Altitude", "Atlas"],
  },
  {
    id: "11",
    title: "Rabat — Kasbah des Oudayas",
    subtitle: "Vue sur l'Atlantique",
    location: "Rabat",
    country: "Maroc",
    continent: "Afrique",
    category: "landmarks",
    thumbnail: "https://images.unsplash.com/photo-1571151424566-64e3e3dd0a7c?w=800&q=80",
    views: 38900,
    year: 2024,
    featured: false,
    new: false,
    description: "La Kasbah des Oudayas domine l'embouchure du Bou Regreg et offre une vue imprenable sur l'Atlantique et Salé.",
    coords: { lat: 34.0354, lng: -6.8498 },
    tags: ["Kasbah", "Atlantique", "Fortification"],
  },
  {
    id: "12",
    title: "Vallée du Dadès",
    subtitle: "Route des Kasbahs",
    location: "Boumalne Dadès",
    country: "Maroc",
    continent: "Afrique",
    category: "aerial",
    thumbnail: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80",
    views: 51300,
    year: 2023,
    featured: false,
    new: false,
    description: "Vue aérienne des méandres spectaculaires de la rivière Dadès serpentant entre les hauts plateaux de l'Atlas.",
    coords: { lat: 31.3667, lng: -5.9833 },
    tags: ["Aérien", "Gorges", "Rivière"],
  },
];

export const news: NewsItem[] = [
  {
    id: "1",
    title: "Nouveau panorama : Désert de Merzouga en 16K",
    excerpt: "Notre équipe vient de finaliser un panorama 360° en résolution 16K du lever de soleil sur les dunes de l'Erg Chebbi.",
    date: "10 Juin 2026",
    image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=600&q=80",
    category: "Nouveau",
  },
  {
    id: "2",
    title: "Partenariat avec l'ONMT pour 50 nouveaux sites",
    excerpt: "LineUp_VR s'associe à l'Office National Marocain du Tourisme pour documenter 50 nouveaux sites en réalité virtuelle.",
    date: "3 Juin 2026",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80",
    category: "Partenariat",
  },
  {
    id: "3",
    title: "Compatible Apple Vision Pro",
    excerpt: "Nos panoramas sont désormais pleinement compatibles avec l'Apple Vision Pro — une immersion totale dans le Maroc.",
    date: "28 Mai 2026",
    image: "https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=600&q=80",
    category: "Technologie",
  },
  {
    id: "4",
    title: "Chefchaouen — 360° de nuit",
    excerpt: "La ville bleue photographiée de nuit pour la première fois en 360°. Un rendu magique des ruelles illuminées.",
    date: "20 Mai 2026",
    image: "https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=600&q=80",
    category: "Nouveau",
  },
];

export const featuredPanoramas = panoramas.filter(p => p.featured);
export const newPanoramas = panoramas.filter(p => p.new);
