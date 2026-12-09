import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Sparkles, Star, UtensilsCrossed, X } from 'lucide-react';
import { useContent } from '@/context/ContentContext';
import { getCategoryIcon } from '@/content/icons';
import { resolveImage } from '@/content/images';
import type { MenuCategory, MenuProduct } from '@/content/types';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

const formatPrice = (price: number) =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
  }).format(price);

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Tarjeta horizontal: foto, nombre, descripción corta y precio bien visible. */
function ProductCard({ item, onOpen }: { item: MenuProduct; onOpen: (item: MenuProduct) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="group flex w-full gap-4 rounded-2xl bg-white/95 p-3 text-left shadow-ocean ring-1 ring-ocean-100/70 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-ocean-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean-500"
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-ocean-50 sm:h-28 sm:w-28">
        <img
          src={resolveImage(item.image)}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {item.popular ? (
          <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-coral-500 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
            <Star className="h-2.5 w-2.5 fill-current" /> Popular
          </span>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <h4 className="font-display text-base font-semibold leading-snug text-ocean-900 group-hover:text-ocean-600 sm:text-lg">
          {item.name}
        </h4>
        <p className="mt-1 line-clamp-2 text-sm text-ocean-600">{item.description}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <span className="text-lg font-bold text-ocean-600">{formatPrice(item.price)}</span>
          <span className="text-xs font-medium text-ocean-400 group-hover:text-ocean-600">Ver detalle →</span>
        </div>
      </div>
    </button>
  );
}

const Menu = () => {
  const { content } = useContent();
  const { menuSection } = content;
  const products = useMemo(
    () => content.products.filter((item) => item.available !== false),
    [content.products]
  );

  // Solo categorías con productos visibles, en el orden definido en el admin.
  const groups = useMemo(
    () =>
      content.categories
        .map((category) => ({
          category,
          items: products.filter((item) => item.category === category.id),
        }))
        .filter((group) => group.items.length > 0),
    [content.categories, products]
  );

  const featured = useMemo(() => products.filter((item) => item.popular).slice(0, 6), [products]);

  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<MenuProduct | null>(null);
  const chipsRef = useRef<HTMLDivElement | null>(null);

  const query = normalize(searchTerm.trim());
  const searchResults = useMemo(
    () =>
      query
        ? products.filter(
            (item) => normalize(item.name).includes(query) || normalize(item.description).includes(query)
          )
        : [],
    [products, query]
  );

  const categoryById = (id: string): MenuCategory | undefined =>
    content.categories.find((category) => category.id === id);

  // Resalta la categoría que se está viendo mientras el cliente hace scroll.
  useEffect(() => {
    if (query) return;
    const sections = groups
      .map((group) => document.getElementById(`cat-${group.category.id}`))
      .filter((el): el is HTMLElement => !!el);
    if (sections.length === 0) return;
    setActiveCategory((current) => current || groups[0].category.id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveCategory(visible.target.id.replace('cat-', ''));
      },
      { rootMargin: '-150px 0px -60% 0px' }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [groups, query]);

  // Mantiene visible el chip activo dentro de la barra deslizable.
  useEffect(() => {
    const chip = chipsRef.current?.querySelector<HTMLElement>(`[data-cat="${activeCategory}"]`);
    if (!chip || !chipsRef.current) return;
    const bar = chipsRef.current;
    bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.clientWidth / 2, behavior: 'smooth' });
  }, [activeCategory]);

  const goToCategory = (id: string) => {
    setSearchTerm('');
    setActiveCategory(id);
    window.requestAnimationFrame(() => {
      document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  // Sugerencias para comparar dentro del detalle (misma categoría).
  const alternatives = selectedProduct
    ? products
        .filter((item) => item.category === selectedProduct.category && item.id !== selectedProduct.id)
        .slice(0, 3)
    : [];

  return (
    <>
      <section id="menu" className="relative pt-28 pb-16 md:pt-32">
        <div className="section-padding mx-auto max-w-6xl">
          <div className="mb-6 text-center md:mb-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-ocean-100/90 px-4 py-2">
              <UtensilsCrossed className="h-4 w-4 text-ocean-600" />
              <span className="text-sm font-medium text-ocean-700">{menuSection.badge}</span>
            </div>
            <h2 className="mb-3 font-display text-4xl font-bold text-ocean-900 sm:text-5xl">{menuSection.title}</h2>
            <p className="mx-auto max-w-2xl text-ocean-600">{menuSection.subtitle}</p>
          </div>

          {/* Barra fija: buscador + categorías */}
          <div className="sticky top-[64px] z-30 -mx-4 mb-8 border-y border-ocean-100/80 bg-white/85 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-3xl sm:border sm:shadow-ocean">
            <div className="relative mx-auto max-w-xl">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ocean-400" />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="¿Qué se te antoja? Busca café, pizza, palta…"
                className="w-full rounded-2xl border border-ocean-200 bg-white py-2.5 pl-9 pr-9 text-ocean-900 shadow-sm focus:border-ocean-500 focus:outline-none"
              />
              {searchTerm ? (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-ocean-400 hover:bg-ocean-50 hover:text-ocean-700"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
            <div
              ref={chipsRef}
              className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {groups.map(({ category, items }) => {
                const Icon = getCategoryIcon(category.icon);
                const isActive = !query && activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    data-cat={category.id}
                    type="button"
                    onClick={() => goToCategory(category.id)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                      isActive
                        ? 'bg-ocean-500 text-white shadow-ocean'
                        : 'bg-ocean-50 text-ocean-700 hover:bg-ocean-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="whitespace-nowrap">{category.name}</span>
                    <span className={`text-xs ${isActive ? 'text-white/75' : 'text-ocean-400'}`}>{items.length}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {query ? (
            <div>
              <p className="mb-4 text-sm text-ocean-600">
                {searchResults.length === 0
                  ? `No encontramos productos para “${searchTerm.trim()}”.`
                  : `${searchResults.length} resultado${searchResults.length === 1 ? '' : 's'} para “${searchTerm.trim()}”`}
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {searchResults.map((item) => (
                  <ProductCard key={item.id} item={item} onOpen={setSelectedProduct} />
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {groups.map(({ category, items }) => {
                const Icon = getCategoryIcon(category.icon);
                const prices = items.map((item) => item.price).filter((price) => price > 0);
                const min = prices.length ? Math.min(...prices) : 0;
                const max = prices.length ? Math.max(...prices) : 0;
                return (
                  <div key={category.id} id={`cat-${category.id}`} className="scroll-mt-[190px]">
                    <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-ocean-100 pb-3">
                      <h3 className="flex items-center gap-3 font-display text-2xl font-semibold text-ocean-900 md:text-3xl">
                        <span className="rounded-xl bg-ocean-500 p-2 text-white shadow-ocean">
                          <Icon className="h-5 w-5" />
                        </span>
                        {category.name}
                      </h3>
                      <p className="text-sm text-ocean-500">
                        {items.length} opcion{items.length === 1 ? '' : 'es'}
                        {min > 0 ? ` · ${min === max ? formatPrice(min) : `desde ${formatPrice(min)}`}` : ''}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {items.map((item) => (
                        <ProductCard key={item.id} item={item} onOpen={setSelectedProduct} />
                      ))}
                    </div>
                  </div>
                );
              })}

              {featured.length > 0 ? (
                <div className="rounded-[32px] bg-ocean-900/95 p-5 text-white shadow-2xl backdrop-blur md:p-7">
                  <div className="mb-5 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-sand-300" />
                    <p className="text-sm uppercase tracking-[0.24em] text-white/70">{menuSection.featuredTitle}</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {featured.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedProduct(item)}
                        className="group overflow-hidden rounded-3xl border border-white/10 bg-white/8 text-left transition-all duration-300 hover:bg-white/12"
                      >
                        <div className="relative h-44 overflow-hidden">
                          <img
                            src={resolveImage(item.image)}
                            alt={item.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-ocean-950/80 via-transparent to-transparent" />
                          <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-coral-500 px-3 py-1 text-xs font-medium text-white">
                            <Star className="h-3 w-3 fill-current" />
                            <span>Favorito</span>
                          </div>
                          <p className="absolute bottom-4 left-4 right-4 font-display text-xl leading-tight text-white">
                            {item.name}
                          </p>
                        </div>
                        <div className="p-4">
                          <p className="mb-3 line-clamp-2 text-sm text-white/75">{item.description}</p>
                          <p className="text-lg font-bold text-sand-300">{formatPrice(item.price)}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>

      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto rounded-[28px] border-0 bg-white p-0">
          {selectedProduct ? (
            <div className="grid grid-cols-1 md:grid-cols-[1.05fr_0.95fr]">
              <div className="relative min-h-[260px] md:min-h-[480px]">
                <img
                  src={resolveImage(selectedProduct.image)}
                  alt={selectedProduct.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                {selectedProduct.popular ? (
                  <div className="absolute left-5 top-5 inline-flex items-center gap-1 rounded-full bg-coral-500 px-3 py-1 text-xs font-medium text-white shadow-lg">
                    <Star className="h-3 w-3 fill-current" />
                    <span>Popular</span>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col p-6 md:p-8">
                <p className="mb-2 text-xs uppercase tracking-[0.24em] text-ocean-500">
                  {categoryById(selectedProduct.category)?.name ?? 'Menú'}
                </p>
                <DialogTitle className="mb-3 font-display text-3xl text-ocean-950">{selectedProduct.name}</DialogTitle>
                <p className="mb-4 font-display text-3xl font-bold text-ocean-600">
                  {formatPrice(selectedProduct.price)}
                </p>
                <DialogDescription className="mb-6 text-base leading-relaxed text-ocean-700">
                  {selectedProduct.description}
                </DialogDescription>

                {menuSection.detailNoteTitle || menuSection.detailNoteText ? (
                  <div className="mb-6 rounded-2xl bg-ocean-50 p-4">
                    <p className="mb-1 text-sm font-semibold text-ocean-900">{menuSection.detailNoteTitle}</p>
                    <p className="text-sm text-ocean-600">{menuSection.detailNoteText}</p>
                  </div>
                ) : null}

                {alternatives.length > 0 ? (
                  <div className="mt-auto">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ocean-500">
                      Compara con otras opciones
                    </p>
                    <div className="space-y-2">
                      {alternatives.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedProduct(item)}
                          className="flex w-full items-center gap-3 rounded-xl border border-ocean-100 p-2 text-left transition-colors hover:bg-ocean-50"
                        >
                          <img
                            src={resolveImage(item.image)}
                            alt=""
                            loading="lazy"
                            className="h-11 w-11 shrink-0 rounded-lg object-cover"
                          />
                          <span className="min-w-0 flex-1 truncate text-sm font-medium text-ocean-900">{item.name}</span>
                          <span className="shrink-0 text-sm font-semibold text-ocean-600">{formatPrice(item.price)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Menu;
