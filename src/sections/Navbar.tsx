import { useEffect, useState } from 'react';
import { Menu, BookOpen, X } from 'lucide-react';
import { useContent } from '@/context/ContentContext';
import { resolveImage } from '@/content/images';

const Navbar = () => {
  const { content } = useContent();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Menú', href: '#menu', show: true },
    { name: 'Nosotros', href: '#nosotros', show: content.about.enabled },
    { name: 'Galería', href: '#galeria', show: content.gallery.enabled },
    { name: 'Contacto', href: '#contacto', show: content.contact.enabled },
  ].filter((link) => link.show);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-500 bg-white/95 backdrop-blur-xl shadow-ocean py-2">
      <div className="section-padding max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <a href="#menu" className="flex items-center gap-3 group">
            <img
              src={resolveImage(content.brand.logo)}
              alt={content.brand.name}
              className={`transition-all duration-300 ${isScrolled ? 'h-12' : 'h-14'}`}
            />
          </a>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="relative font-medium transition-colors duration-300 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-ocean-500 after:transition-all after:duration-300 hover:after:w-full text-ocean-800 hover:text-ocean-600"
              >
                {link.name}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#menu"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-medium transition-all duration-300 bg-ocean-500 text-white shadow-ocean hover:shadow-ocean-lg"
            >
              Ver carta
            </a>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg transition-colors duration-300 text-ocean-800"
              aria-label="Abrir menú"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <div
          className={`md:hidden overflow-hidden transition-all duration-500 ${
            isMobileMenuOpen ? 'max-h-96 mt-4' : 'max-h-0'
          }`}
        >
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-ocean-lg">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-3 px-4 text-ocean-800 hover:bg-ocean-50 rounded-lg transition-colors duration-300"
              >
                {link.name}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="md:hidden fixed bottom-4 left-4 right-4 z-50">
        <a
          href="#menu"
          className="w-full bg-ocean-900 text-white rounded-2xl px-4 py-4 shadow-2xl flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="text-sm text-white/70">Explora la carta</p>
              <p className="font-semibold">Ver productos y precios</p>
            </div>
          </div>
          <span className="text-sm font-medium bg-white text-ocean-900 px-3 py-1 rounded-full">
            Abrir
          </span>
        </a>
      </div>
    </nav>
  );
};

export default Navbar;
