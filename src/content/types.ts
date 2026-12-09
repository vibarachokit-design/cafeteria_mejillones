export interface MenuProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  /** Ruta relativa (ej. "uploads/foto.webp"), URL absoluta o data URL (solo en borrador). */
  image: string;
  category: string;
  popular?: boolean;
  /** Si es false, el producto no se muestra en la carta pública. */
  available?: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  /** Nombre de un ícono de la lista CATEGORY_ICONS. */
  icon: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface GalleryImage {
  src: string;
  alt: string;
  category: string;
}

export interface ScheduleItem {
  day: string;
  hours: string;
}

export interface SiteContent {
  updatedAt: string | null;
  brand: {
    name: string;
    slogan: string;
    logo: string;
    pageTitle: string;
  };
  menuSection: {
    badge: string;
    title: string;
    subtitle: string;
    featuredTitle: string;
    detailNoteTitle: string;
    detailNoteText: string;
  };
  about: {
    enabled: boolean;
    badge: string;
    title: string;
    paragraphs: string[];
    image: string;
    cardTitle: string;
    cardSubtitle: string;
    quote: string;
    features: string[];
    ctaText: string;
    ctaUrl: string;
    stats: StatItem[];
  };
  gallery: {
    enabled: boolean;
    badge: string;
    title: string;
    subtitle: string;
    images: GalleryImage[];
    ctaText: string;
    ctaUrl: string;
  };
  contact: {
    enabled: boolean;
    badge: string;
    title: string;
    subtitle: string;
    address: string;
    addressDetail: string;
    phone: string;
    phoneDetail: string;
    hoursSummary: string;
    hoursDetail: string;
    email: string;
    emailDetail: string;
    schedule: ScheduleItem[];
    whatsappNumber: string;
    instagramUrl: string;
    facebookUrl: string;
    mapsUrl: string;
    mapImage: string;
    socialTitle: string;
    socialText: string;
  };
  footer: {
    description: string;
    services: string[];
  };
  categories: MenuCategory[];
  products: MenuProduct[];
}
