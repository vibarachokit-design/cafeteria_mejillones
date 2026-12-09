const MAX_DIMENSION = 1600;
/** Peso objetivo por defecto (fotos grandes: galería, nosotros). */
const DEFAULT_TARGET_BYTES = 220_000;

const loadImage = (file: File) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo leer la imagen. Prueba con JPG o PNG.'));
    };
    img.src = url;
  });

const byteSize = (dataUrl: string) => Math.round((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75);

/**
 * Redimensiona y comprime la foto (WebP, o JPEG si el navegador no soporta WebP)
 * hasta quedar bajo el peso objetivo. Primero baja la calidad; si no alcanza,
 * reduce el tamaño. Devuelve un data URL (se sube al publicar).
 */
export async function optimizeImage(
  file: File,
  maxDimension = MAX_DIMENSION,
  targetBytes = DEFAULT_TARGET_BYTES
): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('El archivo no es una imagen.');
  const img = await loadImage(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo procesar la imagen.');

  const supportsWebp = canvas.toDataURL('image/webp').startsWith('data:image/webp');
  const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
  const format = supportsWebp ? 'image/webp' : keepAlpha ? 'image/png' : 'image/jpeg';

  let dimension = Math.min(maxDimension, Math.max(img.width, img.height));
  let best = '';
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = dimension / Math.max(img.width, img.height);
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    for (let quality = 0.8; quality >= 0.5; quality -= 0.1) {
      best = canvas.toDataURL(format, quality);
      if (byteSize(best) <= targetBytes || format === 'image/png') break;
    }
    if (byteSize(best) <= targetBytes) return best;
    dimension = Math.round(dimension * 0.8);
    if (dimension < 400) break;
  }
  return best;
}

export const isDataUrl = (value: string | undefined | null): value is string =>
  typeof value === 'string' && value.startsWith('data:image/');

export const dataUrlInfo = (dataUrl: string) => {
  const match = /^data:image\/([a-z0-9+.-]+);base64,(.*)$/i.exec(dataUrl);
  if (!match) throw new Error('Imagen inválida');
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1].replace('svg+xml', 'svg');
  return { ext, base64: match[2] };
};

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'imagen';
