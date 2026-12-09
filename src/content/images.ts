const BASE = import.meta.env.BASE_URL;

/** Convierte una ruta guardada en el contenido a una URL utilizable en <img>. */
export const resolveImage = (value: string | undefined | null) => {
  if (!value) return `${BASE}cafe-latte.jpg`;
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  if (value.startsWith(BASE)) return value;
  return `${BASE}${value.replace(/^\/+/, '')}`;
};

/** Quita el prefijo BASE_URL para guardar rutas relativas en content.json. */
export const toStoredImagePath = (value: string) =>
  value.startsWith(BASE) ? value.slice(BASE.length) : value;

export const whatsappUrl = (number: string, text?: string) => {
  const digits = number.replace(/\D/g, '');
  const query = text ? `&text=${encodeURIComponent(text)}` : '';
  return `https://api.whatsapp.com/send?phone=${digits}${query}`;
};
