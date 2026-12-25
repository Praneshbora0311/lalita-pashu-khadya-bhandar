export const ANIMAL_SLUGS = [
  "cow",
  "horses",
  "goats",
  "sheep",
  "hens",
  "buffaloes",
] as const;

export type AnimalSlug = (typeof ANIMAL_SLUGS)[number];

export interface AnimalMeta {
  slug: AnimalSlug;
  name: string;
  marathiName: string;
  defaultDescription: string;
  heroImage: string;
  cutoutImage: string;
  /** Default 3D position on the rolling countryside terrain */
  position3D: [number, number, number];
  /** Scale of photorealistic cutout plane in 3D world units */
  scale3D: [number, number];
  /** Aspect-preserving hotspot percentages for mobile / fallback meadow */
  hotspot: { x: number; y: number };
  /** Camera focus position when exploring this animal on scroll or click */
  cameraFocus: {
    position: [number, number, number];
    target: [number, number, number];
  };
  facing: "left" | "right";
  accentColor: string;
}

export const BRAND = {
  name: "LALITA PASHU KHADYA BHANDAR",
  marathiName: "ललिता पशु खाद्य भांडार",
  description: "पेंड, भुसा, चुनी व पशुखाद्याचे रिटेल व होलसेल विक्रेते",
  phones: ["9422033035", "9404314103", "7498503346"] as readonly string[],
  defaultWhatsapp: "9404314103",
} as const;

export const ANIMALS: readonly AnimalMeta[] = [
  {
    slug: "cow",
    name: "Cow",
    marathiName: "गाय",
    defaultDescription: "Dedicated feed and nutrition catalogue for dairy and farm cows.",
    heroImage: "/images/animals/cow.jpg",
    cutoutImage: "/images/cutouts/cow.png",
    position3D: [-4.6, 0, -0.4],
    scale3D: [3.2, 2.3],
    hotspot: { x: 20, y: 58 },
    cameraFocus: { position: [-4.2, 2.0, 5.2], target: [-4.6, 1.0, -0.4] },
    facing: "right",
    accentColor: "#2d5a34",
  },
  {
    slug: "horses",
    name: "Horses",
    marathiName: "घोडे",
    defaultDescription: "Dedicated feed and nutrition catalogue for horses.",
    heroImage: "/images/animals/horses.jpg",
    cutoutImage: "/images/cutouts/horse.png",
    position3D: [4.7, 0, -1.5],
    scale3D: [3.5, 2.75],
    hotspot: { x: 80, y: 50 },
    cameraFocus: { position: [4.2, 2.1, 4.4], target: [4.7, 1.25, -1.5] },
    facing: "left",
    accentColor: "#6d4224",
  },
  {
    slug: "goats",
    name: "Goats",
    marathiName: "शेळ्या",
    defaultDescription: "Dedicated feed and nutrition catalogue for goats.",
    heroImage: "/images/animals/goats.jpg",
    cutoutImage: "/images/cutouts/goat.png",
    position3D: [-1.45, 0, 1.65],
    scale3D: [1.95, 1.55],
    hotspot: { x: 40, y: 69 },
    cameraFocus: { position: [-1.4, 1.45, 5.6], target: [-1.45, 0.72, 1.65] },
    facing: "right",
    accentColor: "#5a6b36",
  },
  {
    slug: "sheep",
    name: "Sheep",
    marathiName: "मेंढ्या",
    defaultDescription: "Dedicated feed and nutrition catalogue for sheep.",
    heroImage: "/images/animals/sheep.jpg",
    cutoutImage: "/images/cutouts/sheep.png",
    position3D: [1.75, 0, 1.25],
    scale3D: [1.95, 1.48],
    hotspot: { x: 63, y: 66 },
    cameraFocus: { position: [1.8, 1.4, 5.4], target: [1.75, 0.68, 1.25] },
    facing: "left",
    accentColor: "#486b42",
  },
  {
    slug: "hens",
    name: "Hens",
    marathiName: "कोंबड्या",
    defaultDescription: "Dedicated feed and nutrition catalogue for poultry and hens.",
    heroImage: "/images/animals/hens.jpg",
    cutoutImage: "/images/cutouts/hen.png",
    position3D: [-0.05, 0, 3.05],
    scale3D: [1.02, 0.92],
    hotspot: { x: 51, y: 79 },
    cameraFocus: { position: [0.0, 1.05, 6.0], target: [-0.05, 0.4, 3.05] },
    facing: "right",
    accentColor: "#8c3b27",
  },
  {
    slug: "buffaloes",
    name: "Buffaloes",
    marathiName: "म्हशी",
    defaultDescription: "Dedicated feed and nutrition catalogue for dairy and farm buffaloes.",
    heroImage: "/images/animals/buffaloes.jpg",
    cutoutImage: "/images/cutouts/buffalo.png",
    position3D: [0.15, 0, -2.5],
    scale3D: [3.6, 2.55],
    hotspot: { x: 50, y: 46 },
    cameraFocus: { position: [0.15, 2.25, 3.6], target: [0.15, 1.15, -2.5] },
    facing: "right",
    accentColor: "#1f3d28",
  },
] as const;

export const ANIMAL_MAP: Record<AnimalSlug, AnimalMeta> = ANIMALS.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<AnimalSlug, AnimalMeta>,
);

export function isValidAnimalSlug(value: string): value is AnimalSlug {
  return (ANIMAL_SLUGS as readonly string[]).includes(value);
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `tel:+91${digits.slice(-10)}`;
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
