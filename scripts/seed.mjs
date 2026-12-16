import { createClient } from "@supabase/supabase-js";

import { readFileSync } from "node:fs";

// Variables lues depuis .env.local (jamais de clé dans le code)
const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n").map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean)
    .map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")])
);
if (!env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("SUPABASE_SERVICE_ROLE_KEY manquant dans .env.local");

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

const photos = [
  {
    id: "1", title: "Sommet du Mont-Blanc", place: "Alpes, France", resolution: "12K",
    thumbnail: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
    panorama_url: "",
    description: "Vue imprenable à 4 808 mètres d'altitude, point culminant des Alpes. Ce panorama équirectangulaire capture à 360° le massif enneigé et la vallée de Chamonix en contrebas.",
    coords: { lat: 45.8326, lng: 6.8652 },
    tags: ["Montagne", "Neige", "Alpes", "France"], markers: [],
  },
  {
    id: "2", title: "Dunes de l'Erg Chebbi", place: "Merzouga, Maroc", resolution: "8K",
    thumbnail: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80",
    panorama_url: "",
    description: "Les dunes de l'Erg Chebbi s'élèvent jusqu'à 150 mètres au lever du soleil. Un panorama doré au cœur du Sahara marocain.",
    coords: { lat: 31.0800, lng: -4.0133 },
    tags: ["Désert", "Sahara", "Maroc", "Dunes"], markers: [],
  },
  {
    id: "3", title: "Lagon de Bora Bora", place: "Polynésie française", resolution: "8K",
    thumbnail: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&q=80",
    panorama_url: "",
    description: "Le lagon turquoise de Bora Bora entouré de motus et surmonté du mont Otemanu.",
    coords: { lat: -16.5004, lng: -151.7415 },
    tags: ["Océan", "Lagon", "Polynésie", "Tropique"], markers: [],
  },
  {
    id: "4", title: "Forêt de bambous d'Arashiyama", place: "Kyoto, Japon", resolution: "12K",
    thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    panorama_url: "",
    description: "L'allée de bambous géants d'Arashiyama, l'un des lieux les plus mystiques du Japon.",
    coords: { lat: 35.0094, lng: 135.6720 },
    tags: ["Forêt", "Bambou", "Japon", "Asie"], markers: [],
  },
  {
    id: "5", title: "Canyon Antelope", place: "Arizona, USA", resolution: "8K",
    thumbnail: "https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?w=800&q=80",
    panorama_url: "",
    description: "Les formations de grès ondulantes du Canyon Antelope, sculptées par des siècles d'érosion.",
    coords: { lat: 36.8619, lng: -111.3743 },
    tags: ["Canyon", "Désert", "USA", "Géologie"], markers: [],
  },
  {
    id: "6", title: "Aurores boréales", place: "Tromsø, Norvège", resolution: "12K",
    thumbnail: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&q=80",
    panorama_url: "",
    description: "Les aurores boréales illuminent le ciel arctique de Tromsø en teintes vertes et violettes.",
    coords: { lat: 69.6492, lng: 18.9553 },
    tags: ["Aurores", "Arctique", "Norvège", "Nuit"], markers: [],
  },
  {
    id: "7", title: "Patagonie — Torres del Paine", place: "Chili", resolution: "8K",
    thumbnail: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80",
    panorama_url: "",
    description: "Les tours granitiques du parc national Torres del Paine s'élancent à 2 800 mètres.",
    coords: { lat: -50.9423, lng: -73.4068 },
    tags: ["Montagne", "Patagonie", "Chili", "Nature"], markers: [],
  },
  {
    id: "8", title: "Gorges du Verdon", place: "Provence, France", resolution: "12K",
    thumbnail: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80",
    panorama_url: "",
    description: "Le Grand Canyon européen — falaises de 700 mètres sur les eaux turquoise du Verdon.",
    coords: { lat: 43.7193, lng: 6.3220 },
    tags: ["Canyon", "France", "Eau", "Provence"], markers: [],
  },
  {
    id: "9", title: "Désert de Wadi Rum", place: "Jordanie", resolution: "8K",
    thumbnail: "https://images.unsplash.com/photo-1548195667-1d361ede0f96?w=800&q=80",
    panorama_url: "",
    description: "La Vallée de la Lune — formations rocheuses rouges et dunes de sable fin.",
    coords: { lat: 29.5731, lng: 35.4177 },
    tags: ["Désert", "Jordanie", "Rochers", "Sable"], markers: [],
  },
];

const videos = [
  {
    id: "1", youtube_id: "ZG4vvVI5LpE",
    title: "Marrakech — Jemaa el-Fna 360° VR", place: "Marrakech, Maroc",
    duration: "4:32", quality: "4K 360°",
    thumbnail: "https://images.unsplash.com/photo-1517821362941-f7f753200fef?w=800&q=80",
    coords: { lat: 31.6258, lng: -7.9891 },
  },
  {
    id: "2", youtube_id: "ounl4g6Hlrk",
    title: "Sahara — Erg Chebbi Sunrise VR", place: "Merzouga, Maroc",
    duration: "3:48", quality: "4K 360°",
    thumbnail: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80",
    coords: { lat: 31.0800, lng: -4.0133 },
  },
  {
    id: "3", youtube_id: "h6kzk_yBWTQ",
    title: "Chefchaouen — La Ville Bleue 360°", place: "Chefchaouen, Maroc",
    duration: "5:15", quality: "4K 360°",
    thumbnail: "https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800&q=80",
    coords: { lat: 35.1688, lng: -5.2636 },
  },
  {
    id: "4", youtube_id: "RdZWmF71hGc",
    title: "Ait Benhaddou — Ksar Filmique 4K", place: "Ouarzazate, Maroc",
    duration: "6:02", quality: "4K 360°",
    thumbnail: "https://images.unsplash.com/photo-1563974318767-a4e541af5538?w=800&q=80",
    coords: { lat: 31.0472, lng: -7.1294 },
  },
  {
    id: "5", youtube_id: "oLpkhB80VfU",
    title: "Hassan II Mosque — Casablanca Night 4K", place: "Casablanca, Maroc",
    duration: "3:20", quality: "4K 360°",
    thumbnail: "https://images.unsplash.com/photo-1579762715118-a6f1d4b934f1?w=800&q=80",
    coords: { lat: 33.6087, lng: -7.6326 },
  },
  {
    id: "6", youtube_id: "",
    title: "Toubkal Summit — Atlas Mountains VR", place: "Toubkal, Maroc",
    duration: "7:41", quality: "4K 360°",
    thumbnail: "https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800&q=80",
    coords: { lat: 31.0600, lng: -7.9147 },
  },
];

async function seed() {
  console.log("Insertion des photos...");
  const { error: pe } = await supabase.from("photos").upsert(photos);
  if (pe) { console.error("Photos error:", pe.message); process.exit(1); }
  console.log(`✓ ${photos.length} photos insérées`);

  console.log("Insertion des vidéos...");
  const { error: ve } = await supabase.from("videos").upsert(videos);
  if (ve) { console.error("Vidéos error:", ve.message); process.exit(1); }
  console.log(`✓ ${videos.length} vidéos insérées`);

  console.log("\nTerminé ! Toutes les données sont dans Supabase.");
}

seed();
