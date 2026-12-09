import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Search, Sparkles, Star, UtensilsCrossed } from 'lucide-react';
import { useContent } from '@/context/ContentContext';
import { getCategoryIcon } from '@/content/icons';
import { resolveImage } from '@/content/images';
import type { MenuProduct } from '@/content/types';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

const formatPrice = (price: number) =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
  }).format(price);

const Menu = () => {
  const { content } = useContent();
  const { categories, menuSection } = content;
  const products = useMemo(
    () => content.products.filter((item) => item.available !== false),
    [content.products]
  );

  const [activeCategoryState, setActiveCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<MenuProduct | null>(null);
  const [highlightCategory, setHighlightCategory] = useState(false);
  const categoriesRef = useRef<HTMLDivElement | null>(null);
  const productsRef = useRef<HTMLDivElement | null>(null);

  const categoryCounts = useMemo(
    () =>
      Object.fromEntries(
        categories.map((category) => [
          category.id,
          products.filter((item) => item.category === category.id).length,
        ])
      ),
    [categories, products]
  );

  const activeCategory =
    activeCategoryState && categories.some((c) => c.id === activeCategoryState)
      ? activeCategoryState
      : (categories.find((c) => categoryCounts[c.id] > 0) ?? categories[0])?.id ?? '';

  const featuredProducts = useMemo(
    () => products.filter((item) => item.popular).slice(0, 6),
    [products]
  );

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredItems = products.filter((item) => {
    if (item.category !== activeCategory) return false;
    if (!normalizedSearch) return true;
    return (
      item.name.toLowerCase().includes(normalizedSearch) ||
      item.description.toLowerCase().includes(normalizedSearch)
    );
  });

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? 'Menú';

  const handleSelectCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    window.setTimeout(() => {
      productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  const handleBackToCategories = () => {
    setSelectedProduct(null);
    setHighlightCategory(true);
    window.setTimeout(() => {
      categoriesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    window.setTimeout(() => setHighlightCategory(false), 1800);
  };

  return (
    <>
      <section id="menu" className="bg-gradient-to-b from-white to-ocean-50/50 pt-28 pb-10 md:pt-32 md:pb-16">
        <div className="section-padding max-w-7xl mx-auto">
          <div className="text-center mb-8 md:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-ocean-100 rounded-full mb-4">
              <UtensilsCrossed className="w-4 h-4 text-ocean-600" />
              <span className="text-ocean-700 text-sm font-medium">{menuSection.badge}</span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-ocean-900 mb-4">
              {menuSection.title}
            </h2>
            <p className="text-ocean-600 max-w-2xl mx-auto">{menuSection.subtitle}</p>
          </div>

          <div className="mb-6 md:mb-8">
            <div className="relative max-w-xl mx-auto">
              <Search className="w-4 h-4 text-ocean-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Busca por producto, sabor o descripción..."
                className="w-full pl-9 pr-4 py-3 rounded-2xl border border-ocean-200 bg-white text-ocean-900 focus:outline-none focus:border-ocean-500 shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-8">
            {featuredProducts.length > 0 ? (
              <div className="rounded-[32px] bg-ocean-900 text-white p-5 md:p-7 shadow-2xl">
                <div className="flex items-center gap-2 mb-5">
                  <Sparkles className="w-5 h-5 text-sand-300" />
                  <p className="text-sm uppercase tracking-[0.24em] text-white/70">
                    {menuSection.featuredTitle}
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {featuredProducts.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setSelectedProduct(item)}
                      className="group text-left rounded-3xl overflow-hidden bg-white/8 hover:bg-white/12 border border-white/10 transition-all duration-300"
                    >
                      <div className="relative h-44 overflow-hidden">
                        <img
                          src={resolveImage(item.image)}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ocean-950/80 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-coral-500 px-3 py-1 text-xs font-medium text-white">
                          <Star className="w-3 h-3 fill-current" />
                          <span>Favorito</span>
                        </div>
                        <div className="absolute bottom-4 left-4 right-4">
                          <p className="font-display text-xl leading-tight text-white">{item.name}</p>
                        </div>
                      </div>
                      <div className="p-4">
                        <p className="line-clamp-2 text-sm text-white/75 mb-3">{item.description}</p>
                        <p className="text-lg font-bold text-sand-300">{formatPrice(item.price)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
              <aside className="lg:sticky lg:top-[92px]" ref={categoriesRef}>
                <div className="rounded-3xl border border-ocean-100 bg-white shadow-sm p-4 md:p-5">
                  <p className="text-ocean-500 text-xs uppercase tracking-[0.24em] mb-3">Categorías</p>
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                    {categories.map((category) => {
                      const Icon = getCategoryIcon(category.icon);
                      const isActive = activeCategory === category.id;
                      return (
                        <button
                          key={category.id}
                          onClick={() => handleSelectCategory(category.id)}
                          className={`w-full min-w-0 flex flex-col items-start justify-between gap-2 rounded-2xl px-4 py-3 text-left transition-all duration-300 lg:flex-row lg:items-center lg:gap-3 ${
                            isActive
                              ? `bg-ocean-500 text-white shadow-ocean ${
                                  highlightCategory ? 'ring-4 ring-ocean-200 scale-[1.02]' : ''
                                }`
                              : 'bg-ocean-50/70 text-ocean-800 hover:bg-ocean-100'
                          }`}
                        >
                          <span className="min-w-0 flex items-center gap-3">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="font-medium break-words leading-tight">{category.name}</span>
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${
                              isActive ? 'bg-white/20 text-white' : 'bg-white text-ocean-500'
                            }`}
                          >
                            {categoryCounts[category.id] ?? 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>

              <div ref={productsRef}>
                <div className="mb-6 rounded-3xl bg-ocean-900 text-white p-5 md:p-6 shadow-xl">
                  <p className="text-white/70 text-sm uppercase tracking-[0.24em] mb-2">
                    {categoryName(activeCategory)}
                  </p>
                  <h3 className="font-display text-2xl md:text-3xl">
                    {filteredItems.length} producto{filteredItems.length === 1 ? '' : 's'}
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  {filteredItems.map((item) => (
                    <div
                      key={item.id}
                      className="group bg-white rounded-2xl overflow-hidden shadow-ocean hover:shadow-ocean-lg transition-all duration-500 hover:-translate-y-1 cursor-pointer"
                      onClick={() => setSelectedProduct(item)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          setSelectedProduct(item);
                        }
                      }}
                    >
                      <div className="relative overflow-hidden h-52 md:h-60">
                        <img
                          src={resolveImage(item.image)}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        {item.popular ? (
                          <div className="absolute top-3 left-3 flex items-center gap-1 px-3 py-1 bg-coral-500 text-white text-xs font-medium rounded-full">
                            <Star className="w-3 h-3 fill-current" />
                            <span>Popular</span>
                          </div>
                        ) : null}
                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-ocean-950/85 to-transparent">
                          <div className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                            Toca para ver detalle
                          </div>
                        </div>
                      </div>
                      <div className="p-5 md:p-6">
                        <div className="flex justify-between items-start mb-2 gap-3">
                          <h3 className="font-display text-lg md:text-xl font-semibold text-ocean-900 group-hover:text-ocean-600 transition-colors leading-tight">
                            {item.name}
                          </h3>
                          <span className="text-base md:text-lg font-bold text-ocean-500 shrink-0">
                            {formatPrice(item.price)}
                          </span>
                        </div>
                        <p className="text-ocean-600 text-sm line-clamp-4">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredItems.length === 0 ? (
                  <div className="text-center py-12 text-ocean-600">
                    No encontramos productos para esa búsqueda en esta categoría.
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-w-3xl overflow-hidden rounded-[28px] border-0 bg-white p-0">
          {selectedProduct ? (
            <div className="grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr]">
              <div className="relative min-h-[280px] md:min-h-[520px]">
                <img
                  src={resolveImage(selectedProduct.image)}
                  alt={selectedProduct.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                {selectedProduct.popular ? (
                  <div className="absolute top-5 left-5 inline-flex items-center gap-1 rounded-full bg-coral-500 px-3 py-1 text-xs font-medium text-white shadow-lg">
                    <Star className="w-3 h-3 fill-current" />
                    <span>Popular</span>
                  </div>
                ) : null}
              </div>

              <div className="p-6 md:p-8 flex flex-col">
                <p className="text-ocean-500 text-xs uppercase tracking-[0.24em] mb-3">
                  {categoryName(selectedProduct.category)}
                </p>
                <DialogTitle className="font-display text-3xl text-ocean-950 mb-4">
                  {selectedProduct.name}
                </DialogTitle>
                <DialogDescription className="text-ocean-600 text-base leading-relaxed mb-6">
                  {selectedProduct.description}
                </DialogDescription>

                <div className="rounded-3xl bg-ocean-50 p-5 mb-6">
                  <p className="text-ocean-500 text-xs uppercase tracking-[0.2em] mb-2">Precio</p>
                  <p className="font-display text-4xl text-ocean-900">
                    {formatPrice(selectedProduct.price)}
                  </p>
                </div>

                <button
                  onClick={handleBackToCategories}
                  className="mb-4 inline-flex items-center justify-center gap-2 rounded-2xl border border-ocean-200 bg-white px-4 py-3 text-sm font-medium text-ocean-700 transition-colors hover:bg-ocean-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Volver a categorías</span>
                </button>

                {menuSection.detailNoteTitle || menuSection.detailNoteText ? (
                  <div className="mt-auto rounded-3xl border border-ocean-100 bg-white p-4">
                    <p className="text-sm font-semibold text-ocean-900 mb-1">
                      {menuSection.detailNoteTitle}
                    </p>
                    <p className="text-sm text-ocean-600">{menuSection.detailNoteText}</p>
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
