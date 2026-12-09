import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, EyeOff, Plus, Search, Star, Trash2 } from 'lucide-react';
import type { MenuCategory, MenuProduct, SiteContent } from '@/content/types';
import { CATEGORY_ICONS, getCategoryIcon } from '@/content/icons';
import { resolveImage } from '@/content/images';
import {
  Card,
  Field,
  IconButton,
  ImageField,
  ListEditor,
  TextAreaField,
  TextField,
  Toggle,
  inputClass,
} from './fields';

type EditorProps = {
  content: SiteContent;
  onChange: (next: SiteContent) => void;
};

const BUILT_IN_IMAGES = [
  'hero-cafe.jpg',
  'cafe-latte.jpg',
  'mariscos.jpg',
  'empanadas.jpg',
  'caldo.jpg',
  'torta.jpg',
  'postre.jpg',
  'bahia.jpg',
];

export const collectImages = (content: SiteContent) => [
  ...BUILT_IN_IMAGES,
  ...content.gallery.images.map((i) => i.src),
  ...content.products.map((p) => p.image),
  content.about.image,
  content.contact.mapImage,
];

const formatPrice = (price: number) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 0 }).format(price);

/* ------------------------------------------------------------------ */
/* Productos                                                           */
/* ------------------------------------------------------------------ */

export function ProductsEditor({ content, onChange }: EditorProps) {
  const { products, categories } = content;
  const [selectedId, setSelectedId] = useState<number | null>(products[0]?.id ?? null);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');

  const selected = products.find((p) => p.id === selectedId) ?? null;
  const imageSuggestions = useMemo(() => collectImages(content), [content]);

  const visible = products.filter((p) => {
    if (filter && p.category !== filter) return false;
    const term = search.trim().toLowerCase();
    return !term || p.name.toLowerCase().includes(term);
  });

  const setProducts = (next: MenuProduct[]) => onChange({ ...content, products: next });
  const updateSelected = (patch: Partial<MenuProduct>) => {
    if (!selected) return;
    setProducts(products.map((p) => (p.id === selected.id ? { ...p, ...patch } : p)));
  };

  const nextId = () => products.reduce((max, p) => Math.max(max, p.id), 0) + 1;

  const addProduct = () => {
    const id = nextId();
    const category = filter || categories[0]?.id || 'novedades';
    setProducts([
      ...products,
      {
        id,
        name: 'Nuevo producto',
        description: '',
        price: 0,
        image: 'cafe-latte.jpg',
        category,
        popular: false,
        available: true,
      },
    ]);
    setSelectedId(id);
    setSearch('');
  };

  const duplicate = () => {
    if (!selected) return;
    const id = nextId();
    const index = products.findIndex((p) => p.id === selected.id);
    const copy = { ...selected, id, name: `${selected.name} (copia)` };
    setProducts([...products.slice(0, index + 1), copy, ...products.slice(index + 1)]);
    setSelectedId(id);
  };

  const remove = () => {
    if (!selected) return;
    if (!window.confirm(`¿Eliminar "${selected.name}" de la carta?`)) return;
    const index = products.findIndex((p) => p.id === selected.id);
    const next = products.filter((p) => p.id !== selected.id);
    setProducts(next);
    setSelectedId(next[Math.min(index, next.length - 1)]?.id ?? null);
  };

  /** Mueve dentro de la misma categoría (el orden se respeta en la carta). */
  const move = (delta: number) => {
    if (!selected) return;
    const sameCat = products.filter((p) => p.category === selected.category);
    const pos = sameCat.findIndex((p) => p.id === selected.id);
    const target = sameCat[pos + delta];
    if (!target) return;
    const a = products.findIndex((p) => p.id === selected.id);
    const b = products.findIndex((p) => p.id === target.id);
    const next = [...products];
    [next[a], next[b]] = [next[b], next[a]];
    setProducts(next);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-5 items-start">
      <Card>
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ocean-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto…"
              className={`${inputClass} pl-9`}
            />
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className={inputClass}>
            <option value="">Todas las categorías ({products.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({products.filter((p) => p.category === c.id).length})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={addProduct}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-ocean-900 px-3 py-2 text-sm font-medium text-white hover:bg-ocean-800"
          >
            <Plus className="h-4 w-4" /> Nuevo producto
          </button>
        </div>
        <ul className="max-h-[60vh] overflow-y-auto -mx-2 divide-y divide-ocean-50">
          {visible.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors ${
                  p.id === selectedId ? 'bg-ocean-100' : 'hover:bg-ocean-50'
                }`}
              >
                <img
                  src={resolveImage(p.image)}
                  alt=""
                  loading="lazy"
                  className="h-10 w-10 shrink-0 rounded-lg object-cover bg-ocean-50"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-sm font-medium text-ocean-900 truncate">
                    {p.popular ? <Star className="h-3 w-3 shrink-0 fill-coral-500 text-coral-500" /> : null}
                    {p.available === false ? <EyeOff className="h-3 w-3 shrink-0 text-ocean-400" /> : null}
                    <span className="truncate">{p.name}</span>
                  </span>
                  <span className="block text-xs text-ocean-500">{formatPrice(p.price)}</span>
                </span>
              </button>
            </li>
          ))}
          {visible.length === 0 ? <li className="p-4 text-center text-sm text-ocean-400">Sin resultados</li> : null}
        </ul>
      </Card>

      {selected ? (
        <Card
          title="Editar producto"
          actions={
            <div className="flex gap-1">
              <IconButton label="Subir en su categoría" onClick={() => move(-1)}>
                <ArrowUp className="h-4 w-4" />
              </IconButton>
              <IconButton label="Bajar en su categoría" onClick={() => move(1)}>
                <ArrowDown className="h-4 w-4" />
              </IconButton>
              <IconButton label="Duplicar" onClick={duplicate}>
                <Copy className="h-4 w-4" />
              </IconButton>
              <IconButton label="Eliminar" danger onClick={remove}>
                <Trash2 className="h-4 w-4" />
              </IconButton>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField label="Nombre" value={selected.name} onChange={(name) => updateSelected({ name })} />
            <Field label="Precio (CLP)">
              <input
                type="number"
                min={0}
                step={100}
                value={Number.isFinite(selected.price) ? selected.price : 0}
                onChange={(e) => updateSelected({ price: Math.max(0, Number(e.target.value) || 0) })}
                className={inputClass}
              />
            </Field>
          </div>
          <TextAreaField
            label="Descripción"
            value={selected.description}
            onChange={(description) => updateSelected({ description })}
            rows={4}
          />
          <Field label="Categoría">
            <select
              value={selected.category}
              onChange={(e) => updateSelected({ category: e.target.value })}
              className={inputClass}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="flex flex-wrap gap-6">
            <Toggle
              label="Destacado / Popular"
              checked={!!selected.popular}
              onChange={(popular) => updateSelected({ popular })}
            />
            <Toggle
              label="Visible en la carta"
              checked={selected.available !== false}
              onChange={(available) => updateSelected({ available })}
            />
          </div>
          <ImageField
            label="Foto del producto"
            value={selected.image}
            onChange={(image) => updateSelected({ image })}
            suggestions={imageSuggestions}
            maxDimension={1000}
            targetBytes={120_000}
          />
        </Card>
      ) : (
        <Card>
          <p className="text-sm text-ocean-500">Selecciona un producto o crea uno nuevo.</p>
        </Card>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Categorías                                                          */
/* ------------------------------------------------------------------ */

export function CategoriesEditor({ content, onChange }: EditorProps) {
  const { categories, products } = content;
  const count = (id: string) => products.filter((p) => p.category === id).length;

  const setCategories = (next: MenuCategory[]) => {
    const removed = categories.filter((c) => !next.some((n) => n.id === c.id));
    const blocked = removed.find((c) => count(c.id) > 0);
    if (blocked) {
      window.alert(
        `La categoría "${blocked.name}" tiene ${count(blocked.id)} producto(s). Muévelos a otra categoría antes de eliminarla.`
      );
      return;
    }
    onChange({ ...content, categories: next });
  };

  // El id es interno y no cambia al renombrar, así los productos siguen vinculados.
  const newCategory = (): MenuCategory => ({
    id: `cat-${Date.now().toString(36)}`,
    name: 'Nueva categoría',
    icon: 'UtensilsCrossed',
  });

  return (
    <Card title="Categorías de la carta">
      <p className="text-sm text-ocean-500">
        El orden de esta lista es el orden en que aparecen en la carta. Para eliminar una categoría primero
        mueve sus productos a otra.
      </p>
      <ListEditor
        items={categories}
        onChange={setCategories}
        createItem={newCategory}
        addLabel="Agregar categoría"
        renderItem={(category, update) => {
          const Icon = getCategoryIcon(category.icon);
          return (
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_180px_80px] gap-2 items-center rounded-xl bg-ocean-50/60 p-2">
              <input
                value={category.name}
                onChange={(e) => update({ ...category, name: e.target.value })}
                className={inputClass}
              />
              <div className="flex items-center gap-2">
                <Icon className="h-5 w-5 shrink-0 text-ocean-600" />
                <select
                  value={category.icon}
                  onChange={(e) => update({ ...category, icon: e.target.value })}
                  className={inputClass}
                >
                  {Object.keys(CATEGORY_ICONS).map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <span className="text-xs text-ocean-500 text-center">{count(category.id)} productos</span>
            </div>
          );
        }}
      />
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Textos del sitio                                                    */
/* ------------------------------------------------------------------ */

export function TextsEditor({ content, onChange }: EditorProps) {
  const { brand, menuSection, about, contact, footer } = content;
  const images = useMemo(() => collectImages(content), [content]);

  const set = <K extends keyof SiteContent>(key: K, patch: Partial<SiteContent[K]>) =>
    onChange({ ...content, [key]: { ...(content[key] as object), ...patch } });

  return (
    <div className="space-y-5">
      <Card title="Marca">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Nombre del local" value={brand.name} onChange={(name) => set('brand', { name })} />
          <TextField label="Eslogan" value={brand.slogan} onChange={(slogan) => set('brand', { slogan })} />
        </div>
        <TextField
          label="Título de la pestaña del navegador"
          value={brand.pageTitle}
          onChange={(pageTitle) => set('brand', { pageTitle })}
        />
        <ImageField
          label="Logo"
          value={brand.logo}
          onChange={(logo) => set('brand', { logo })}
          maxDimension={600}
          targetBytes={80_000}
        />
      </Card>

      <Card title="Sección Menú">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Etiqueta superior" value={menuSection.badge} onChange={(badge) => set('menuSection', { badge })} />
          <TextField label="Título" value={menuSection.title} onChange={(title) => set('menuSection', { title })} />
        </div>
        <TextAreaField
          label="Subtítulo"
          value={menuSection.subtitle}
          onChange={(subtitle) => set('menuSection', { subtitle })}
          rows={2}
        />
        <TextField
          label="Título del bloque de destacados"
          value={menuSection.featuredTitle}
          onChange={(featuredTitle) => set('menuSection', { featuredTitle })}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField
            label="Nota en detalle de producto (título)"
            value={menuSection.detailNoteTitle}
            onChange={(detailNoteTitle) => set('menuSection', { detailNoteTitle })}
          />
          <TextField
            label="Nota en detalle de producto (texto)"
            value={menuSection.detailNoteText}
            onChange={(detailNoteText) => set('menuSection', { detailNoteText })}
          />
        </div>
      </Card>

      <Card
        title="Sección Nosotros"
        actions={<Toggle label="Mostrar" checked={about.enabled} onChange={(enabled) => set('about', { enabled })} />}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Etiqueta superior" value={about.badge} onChange={(badge) => set('about', { badge })} />
          <TextField label="Título" value={about.title} onChange={(title) => set('about', { title })} />
        </div>
        <Field label="Párrafos">
          <ListEditor
            items={about.paragraphs}
            onChange={(paragraphs) => set('about', { paragraphs })}
            createItem={() => ''}
            addLabel="Agregar párrafo"
            renderItem={(text, update) => (
              <textarea value={text} rows={3} onChange={(e) => update(e.target.value)} className={inputClass} />
            )}
          />
        </Field>
        <ImageField label="Imagen" value={about.image} onChange={(image) => set('about', { image })} suggestions={images} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TextField label="Tarjeta: título" value={about.cardTitle} onChange={(cardTitle) => set('about', { cardTitle })} />
          <TextField
            label="Tarjeta: subtítulo"
            value={about.cardSubtitle}
            onChange={(cardSubtitle) => set('about', { cardSubtitle })}
          />
          <TextField label="Tarjeta: frase" value={about.quote} onChange={(quote) => set('about', { quote })} />
        </div>
        <Field label="Características (lista con viñetas)">
          <ListEditor
            items={about.features}
            onChange={(features) => set('about', { features })}
            createItem={() => ''}
            addLabel="Agregar característica"
            renderItem={(text, update) => (
              <input value={text} onChange={(e) => update(e.target.value)} className={inputClass} />
            )}
          />
        </Field>
        <Field label="Cifras destacadas">
          <ListEditor
            items={about.stats}
            onChange={(stats) => set('about', { stats })}
            createItem={() => ({ value: '', label: '' })}
            addLabel="Agregar cifra"
            renderItem={(stat, update) => (
              <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-2">
                <input
                  value={stat.value}
                  placeholder="100%"
                  onChange={(e) => update({ ...stat, value: e.target.value })}
                  className={inputClass}
                />
                <input
                  value={stat.label}
                  placeholder="Descripción"
                  onChange={(e) => update({ ...stat, label: e.target.value })}
                  className={inputClass}
                />
              </div>
            )}
          />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Botón: texto" value={about.ctaText} onChange={(ctaText) => set('about', { ctaText })} />
          <TextField label="Botón: enlace" value={about.ctaUrl} onChange={(ctaUrl) => set('about', { ctaUrl })} />
        </div>
      </Card>

      <Card
        title="Sección Contacto"
        actions={<Toggle label="Mostrar" checked={contact.enabled} onChange={(enabled) => set('contact', { enabled })} />}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Etiqueta superior" value={contact.badge} onChange={(badge) => set('contact', { badge })} />
          <TextField label="Título" value={contact.title} onChange={(title) => set('contact', { title })} />
        </div>
        <TextAreaField label="Subtítulo" value={contact.subtitle} onChange={(subtitle) => set('contact', { subtitle })} rows={2} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Dirección" value={contact.address} onChange={(address) => set('contact', { address })} />
          <TextField
            label="Dirección (detalle)"
            value={contact.addressDetail}
            onChange={(addressDetail) => set('contact', { addressDetail })}
          />
          <TextField label="Teléfono" value={contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextField
            label="Teléfono (detalle)"
            value={contact.phoneDetail}
            onChange={(phoneDetail) => set('contact', { phoneDetail })}
          />
          <TextField label="Email" value={contact.email} onChange={(email) => set('contact', { email })} />
          <TextField
            label="Email (detalle)"
            value={contact.emailDetail}
            onChange={(emailDetail) => set('contact', { emailDetail })}
          />
          <TextField
            label="Horario (resumen)"
            value={contact.hoursSummary}
            onChange={(hoursSummary) => set('contact', { hoursSummary })}
          />
          <TextField
            label="Horario (detalle)"
            value={contact.hoursDetail}
            onChange={(hoursDetail) => set('contact', { hoursDetail })}
          />
        </div>
        <Field label="Horario por día">
          <ListEditor
            items={contact.schedule}
            onChange={(schedule) => set('contact', { schedule })}
            createItem={() => ({ day: '', hours: '' })}
            addLabel="Agregar día"
            renderItem={(row, update) => (
              <div className="grid grid-cols-2 gap-2">
                <input value={row.day} placeholder="Lunes" onChange={(e) => update({ ...row, day: e.target.value })} className={inputClass} />
                <input
                  value={row.hours}
                  placeholder="17:00 - 23:00"
                  onChange={(e) => update({ ...row, hours: e.target.value })}
                  className={inputClass}
                />
              </div>
            )}
          />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField
            label="Número de WhatsApp"
            hint="Con código de país, sin espacios. Ej: 56933806302"
            value={contact.whatsappNumber}
            onChange={(whatsappNumber) => set('contact', { whatsappNumber })}
          />
          <TextField label="Instagram (URL)" value={contact.instagramUrl} onChange={(instagramUrl) => set('contact', { instagramUrl })} />
          <TextField
            label="Facebook (URL)"
            hint="Déjalo vacío para ocultarlo"
            value={contact.facebookUrl}
            onChange={(facebookUrl) => set('contact', { facebookUrl })}
          />
          <TextField label="Google Maps (URL)" value={contact.mapsUrl} onChange={(mapsUrl) => set('contact', { mapsUrl })} />
          <TextField label="Redes: título" value={contact.socialTitle} onChange={(socialTitle) => set('contact', { socialTitle })} />
          <TextField label="Redes: texto" value={contact.socialText} onChange={(socialText) => set('contact', { socialText })} />
        </div>
        <ImageField
          label="Imagen del mapa"
          value={contact.mapImage}
          onChange={(mapImage) => set('contact', { mapImage })}
          suggestions={images}
        />
      </Card>

      <Card title="Pie de página">
        <TextAreaField
          label="Descripción"
          value={footer.description}
          onChange={(description) => set('footer', { description })}
          rows={2}
        />
        <Field label="Servicios">
          <ListEditor
            items={footer.services}
            onChange={(services) => set('footer', { services })}
            createItem={() => ''}
            addLabel="Agregar servicio"
            renderItem={(text, update) => (
              <input value={text} onChange={(e) => update(e.target.value)} className={inputClass} />
            )}
          />
        </Field>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Galería                                                             */
/* ------------------------------------------------------------------ */

export function GalleryEditor({ content, onChange }: EditorProps) {
  const { gallery } = content;
  const set = (patch: Partial<SiteContent['gallery']>) => onChange({ ...content, gallery: { ...gallery, ...patch } });
  const images = useMemo(() => collectImages(content), [content]);
  const categories = Array.from(new Set(gallery.images.map((i) => i.category).filter(Boolean)));

  return (
    <div className="space-y-5">
      <Card title="Textos de la galería" actions={<Toggle label="Mostrar" checked={gallery.enabled} onChange={(enabled) => set({ enabled })} />}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Etiqueta superior" value={gallery.badge} onChange={(badge) => set({ badge })} />
          <TextField label="Título" value={gallery.title} onChange={(title) => set({ title })} />
        </div>
        <TextAreaField label="Subtítulo" value={gallery.subtitle} onChange={(subtitle) => set({ subtitle })} rows={2} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Botón: texto" value={gallery.ctaText} onChange={(ctaText) => set({ ctaText })} />
          <TextField
            label="Botón: enlace"
            hint="Déjalo vacío para ocultar el botón"
            value={gallery.ctaUrl}
            onChange={(ctaUrl) => set({ ctaUrl })}
          />
        </div>
      </Card>

      <Card title={`Fotos (${gallery.images.length})`}>
        <p className="text-sm text-ocean-500">
          La categoría sirve para los filtros de la galería (Ambiente, Cafés, Platos…).
        </p>
        <datalist id="gallery-categories">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <ListEditor
          items={gallery.images}
          onChange={(next) => set({ images: next })}
          createItem={() => ({ src: '', alt: '', category: categories[0] ?? 'Ambiente' })}
          addLabel="Agregar foto"
          renderItem={(img, update, index) => (
            <div className="rounded-2xl bg-ocean-50/60 p-3 space-y-3">
              <ImageField
                label={`Foto ${index + 1}`}
                value={img.src}
                onChange={(src) => update({ ...img, src })}
                suggestions={images}
              />
              <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_180px] gap-2">
                <TextField label="Descripción" value={img.alt} onChange={(alt) => update({ ...img, alt })} />
                <Field label="Categoría">
                  <input
                    list="gallery-categories"
                    value={img.category}
                    onChange={(e) => update({ ...img, category: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              </div>
            </div>
          )}
        />
      </Card>
    </div>
  );
}
