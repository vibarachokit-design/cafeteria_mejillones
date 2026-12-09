import { defaultMenuProducts, menuCategories } from '@/data/menuData';
import type { SiteContent } from './types';

/**
 * Contenido inicial del sitio. Se usa solo si todavía no existe
 * public/content.json (es decir, antes de la primera publicación desde el admin).
 */
export const defaultContent: SiteContent = {
  updatedAt: null,
  brand: {
    name: 'Espacio Kihnally',
    slogan: 'Donde el Norte se siente',
    logo: 'logo-kihnally.png',
    pageTitle: 'Espacio Kihnally - Donde el Norte se siente',
  },
  menuSection: {
    badge: 'Carta para clientes',
    title: 'Menú Kihnally',
    subtitle: 'Explora la carta completa, revisa categorías, fotos y precios.',
    featuredTitle: 'Destacados de la casa',
    detailNoteTitle: 'Ideal para decidir con calma',
    detailNoteText:
      'Revisa el detalle completo y luego pide este producto a la garzona cuando estés listo.',
  },
  about: {
    enabled: true,
    badge: 'Nuestra Historia',
    title: 'Un Rincón del Norte',
    paragraphs: [
      'Espacio Kihnally nació del amor por el café de especialidad y la gastronomía local de Mejillones. Ubicados en el corazón de esta histórica ciudad del norte de Chile, hemos creado un espacio donde cada producto lleva el sabor y la esencia del desierto y el mar.',
      'Nuestro nombre rinde homenaje a la identidad norteña. Como dice nuestro eslogan, aquí es "Donde el Norte se siente". Cada taza de café, cada pizza artesanal y cada refresco del desierto celebra la riqueza de nuestra tierra.',
      'Nos enorgullece trabajar con productores locales y ofrecer una experiencia única que combina la tradición cafetera con la creatividad de sabores inspirados en el norte de Chile. Desde nuestras Tazas con Alma hasta las Pizzas Rondas del Desierto, cada producto cuenta una historia.',
    ],
    image: 'bahia.jpg',
    cardTitle: 'Desde 2020',
    cardSubtitle: 'Tradición norteña',
    quote: '"Donde el Norte se siente"',
    features: [
      'Café de especialidad',
      'Pizzas artesanales',
      'Productos locales',
      'Ambiente acogedor',
    ],
    ctaText: 'Síguenos en Instagram',
    ctaUrl: 'https://www.instagram.com/espacio_kihnally',
    stats: [
      { value: '5+', label: 'Años de experiencia' },
      { value: '10.000+', label: 'Clientes satisfechos' },
      { value: '50+', label: 'Productos únicos' },
      { value: '100%', label: 'Ingredientes frescos' },
    ],
  },
  gallery: {
    enabled: true,
    badge: 'Momentos Especiales',
    title: 'Galería',
    subtitle:
      'Un vistazo a nuestra cafetería, nuestros platillos y las vistas espectaculares que nos rodean en la bahía de Mejillones.',
    images: [
      { src: 'hero-cafe.jpg', alt: 'Interior de la cafetería con vista al mar', category: 'Ambiente' },
      { src: 'cafe-latte.jpg', alt: 'Latte art con diseño de ola', category: 'Cafés' },
      { src: 'mariscos.jpg', alt: 'Paila marina con mejillones frescos', category: 'Platos' },
      { src: 'empanadas.jpg', alt: 'Empanadas de mariscos', category: 'Platos' },
      { src: 'caldo.jpg', alt: 'Caldo de mariscos humeante', category: 'Platos' },
      { src: 'torta.jpg', alt: 'Torta de hojas con frutos rojos', category: 'Postres' },
      { src: 'postre.jpg', alt: 'Tres leches con caramelo', category: 'Postres' },
      { src: 'bahia.jpg', alt: 'Vista panorámica de la bahía', category: 'Vistas' },
    ],
    ctaText: 'Síguenos en @espacio_kihnally',
    ctaUrl: 'https://www.instagram.com/espacio_kihnally',
  },
  contact: {
    enabled: true,
    badge: 'Contáctanos',
    title: 'Visítanos',
    subtitle:
      'Estamos ubicados en el corazón de Mejillones. Ven a disfrutar de una experiencia única con los sabores del norte.',
    address: 'Pje. Lord Cochrane 049',
    addressDetail: 'Mejillones, Antofagasta, Chile',
    phone: '+56 9 3380 6302',
    phoneDetail: 'Llamadas y WhatsApp',
    hoursSummary: 'Lunes a Domingo',
    hoursDetail: 'Martes: Cerrado',
    email: 'espaciokihnally@gmail.com',
    emailDetail: 'Responde en 24 hrs',
    schedule: [
      { day: 'Domingo', hours: '17:00 - 23:30' },
      { day: 'Lunes', hours: '17:00 - 23:00' },
      { day: 'Martes', hours: 'Cerrado' },
      { day: 'Miércoles', hours: '17:00 - 23:00' },
      { day: 'Jueves', hours: '17:00 - 23:00' },
      { day: 'Viernes', hours: '17:00 - 23:30' },
      { day: 'Sábado', hours: '17:00 - 23:30' },
    ],
    whatsappNumber: '56933806302',
    instagramUrl: 'https://www.instagram.com/espacio_kihnally',
    facebookUrl: '',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=-23.0997271,-70.4567622',
    mapImage: 'bahia.jpg',
    socialTitle: 'Síguenos en redes',
    socialText: 'Mantente al día con nuestras novedades, promociones especiales y eventos.',
  },
  footer: {
    description:
      'Explora nuestra carta digital, descubre productos y pide a la garzona tus favoritos.',
    services: [
      'Café de especialidad',
      'Pizzas artesanales',
      'Refrescos del desierto',
      'Para llevar',
      'A domicilio',
    ],
  },
  categories: menuCategories,
  products: defaultMenuProducts,
};
