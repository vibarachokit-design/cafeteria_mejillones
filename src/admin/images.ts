const MAX_DIMENSION = 1600;
const MAX_BYTES = 450_000;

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

/** Redimensiona y comprime la foto a WebP. Devuelve un data URL (se sube al publicar). */
export async function optimizeImage(file: File, maxDimension = MAX_DIMENSION): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('El archivo no es una imagen.');
  const img = await loadImage(file);
  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo procesar la imagen.');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
  let quality = 0.85;
  let dataUrl = canvas.toDataURL('image/webp', quality);
  // ~4/3 de overhead por base64
  while (dataUrl.length * 0.75 > MAX_BYTES && quality > 0.5) {
    quality -= 0.08;
    dataUrl = canvas.toDataURL('image/webp', quality);
  }
  if (!dataUrl.startsWith('data:image/webp')) {
    // Navegadores sin WebP (Safari antiguo): JPEG, salvo que tenga transparencia.
    dataUrl = canvas.toDataURL(keepAlpha ? 'image/png' : 'image/jpeg', 0.85);
  }
  return dataUrl;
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
