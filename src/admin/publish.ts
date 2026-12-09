import type { SiteContent } from '@/content/types';
import { toStoredImagePath } from '@/content/images';
import { utf8ToBase64 } from './crypto';
import type { GitHubClient } from './github';
import { dataUrlInfo, isDataUrl, slugify } from './images';

export const CONTENT_PATH = 'public/content.json';
export const ADMIN_CONFIG_PATH = 'public/admin-config.json';

/**
 * Sube las imágenes nuevas (data URLs) a public/uploads/ y content.json en un solo commit.
 * Devuelve el contenido final, con rutas relativas en lugar de data URLs.
 */
export async function publishContent(client: GitHubClient, draft: SiteContent, username: string) {
  const content: SiteContent = structuredClone(draft);
  const files: { path: string; base64: string }[] = [];
  const stamp = Date.now();
  const seen = new Map<string, string>();
  let counter = 0;

  const store = (value: string, hint: string) => {
    if (!isDataUrl(value)) return toStoredImagePath(value);
    const existing = seen.get(value);
    if (existing) return existing;
    const { ext, base64 } = dataUrlInfo(value);
    const relative = `uploads/${stamp}-${counter++}-${slugify(hint)}.${ext}`;
    files.push({ path: `public/${relative}`, base64 });
    seen.set(value, relative);
    return relative;
  };

  content.brand.logo = store(content.brand.logo, 'logo');
  content.about.image = store(content.about.image, 'nosotros');
  content.contact.mapImage = store(content.contact.mapImage, 'mapa');
  content.gallery.images = content.gallery.images.map((img) => ({
    ...img,
    src: store(img.src, img.alt || 'galeria'),
  }));
  content.products = content.products.map((product) => ({
    ...product,
    image: store(product.image, product.name),
  }));
  content.updatedAt = new Date().toISOString();

  files.push({ path: CONTENT_PATH, base64: utf8ToBase64(JSON.stringify(content, null, 2) + '\n') });

  const imageCount = files.length - 1;
  const message =
    `Contenido actualizado desde el panel admin (${username})` +
    (imageCount > 0 ? ` + ${imageCount} imagen${imageCount === 1 ? '' : 'es'}` : '');

  await client.commitFiles(files, message);
  return content;
}
