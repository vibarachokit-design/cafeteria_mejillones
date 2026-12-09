import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { defaultContent } from '@/content/defaultContent';
import type { SiteContent } from '@/content/types';

export const DRAFT_STORAGE_KEY = 'kihnally-admin-draft';
const CACHE_STORAGE_KEY = 'kihnally-content-cache';

/** Completa claves faltantes con los valores por defecto (por si content.json es de una versión anterior). */
export const normalizeContent = (raw: Partial<SiteContent> | null | undefined): SiteContent => {
  const base = defaultContent;
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    brand: { ...base.brand, ...raw.brand },
    menuSection: { ...base.menuSection, ...raw.menuSection },
    about: { ...base.about, ...raw.about },
    gallery: { ...base.gallery, ...raw.gallery },
    contact: { ...base.contact, ...raw.contact },
    footer: { ...base.footer, ...raw.footer },
    categories: Array.isArray(raw.categories) ? raw.categories : base.categories,
    products: Array.isArray(raw.products) ? raw.products : base.products,
  };
};

export const fetchPublishedContent = async (): Promise<SiteContent | null> => {
  const response = await fetch(`${import.meta.env.BASE_URL}content.json?t=${Date.now()}`, {
    cache: 'no-store',
  });
  if (!response.ok) return null;
  try {
    return normalizeContent((await response.json()) as Partial<SiteContent>);
  } catch {
    return null;
  }
};

const readJson = <T,>(key: string): T | null => {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
};

const isPreviewMode = () =>
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('preview') === '1';

interface ContentContextValue {
  content: SiteContent;
  isPreview: boolean;
}

const ContentContext = createContext<ContentContextValue | undefined>(undefined);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [isPreview] = useState(isPreviewMode);
  const [content, setContent] = useState<SiteContent>(() => {
    if (isPreviewMode()) {
      const draft = readJson<SiteContent>(DRAFT_STORAGE_KEY);
      if (draft) return normalizeContent(draft);
    }
    return normalizeContent(readJson<SiteContent>(CACHE_STORAGE_KEY) ?? defaultContent);
  });

  useEffect(() => {
    if (isPreview && readJson(DRAFT_STORAGE_KEY)) return;
    let cancelled = false;
    fetchPublishedContent()
      .then((published) => {
        if (cancelled || !published) return;
        setContent(published);
        try {
          window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(published));
        } catch {
          // Sin espacio en localStorage: no es crítico.
        }
      })
      .catch(() => {
        // Sin conexión: se mantiene la última copia conocida.
      });
    return () => {
      cancelled = true;
    };
  }, [isPreview]);

  useEffect(() => {
    document.title = content.brand.pageTitle;
  }, [content.brand.pageTitle]);

  return (
    <ContentContext.Provider value={{ content, isPreview }}>{children}</ContentContext.Provider>
  );
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent debe usarse dentro de ContentProvider');
  return ctx;
}
