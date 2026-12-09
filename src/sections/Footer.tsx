import { Anchor, Heart, Instagram, Lock, MapPin, MessageCircle } from 'lucide-react';
import { useContent } from '@/context/ContentContext';
import { whatsappUrl } from '@/content/images';

const Footer = () => {
  const { content } = useContent();
  const { brand, contact, footer } = content;
  const currentYear = new Date().getFullYear();

  const navegacion = [
    { name: 'Menú', href: '#menu', show: true },
    { name: 'Nosotros', href: '#nosotros', show: content.about.enabled },
    { name: 'Galería', href: '#galeria', show: content.gallery.enabled },
    { name: 'Contacto', href: '#contacto', show: contact.enabled },
  ].filter((link) => link.show);

  return (
    <footer className="bg-ocean-900 text-white pb-24 md:pb-0">
      <div className="relative h-20 bg-ocean-50/50">
        <svg
          className="absolute bottom-0 w-full h-20"
          viewBox="0 0 1440 80"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M0 80L48 73.3C96 67 192 53 288 48C384 43 480 48 576 53.3C672 59 768 64 864 64C960 64 1056 59 1152 53.3C1248 48 1344 43 1392 40.7L1440 38V80H1392C1344 80 1248 80 1152 80C1056 80 960 80 864 80C768 80 672 80 576 80C480 80 384 80 288 80C192 80 96 80 48 80H0Z"
            fill="#0a4d68"
          />
        </svg>
      </div>

      <div className="section-padding max-w-7xl mx-auto pt-10 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div className="lg:col-span-1">
            <a href="#menu" className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-ocean-500 rounded-full">
                <Anchor className="w-6 h-6 text-white" />
              </div>
              <span className="font-display text-xl font-semibold">{brand.name}</span>
            </a>
            <p className="text-ocean-200 text-sm mb-2">{brand.slogan}</p>
            <p className="text-ocean-300 text-sm mb-6">{footer.description}</p>
            <div className="flex gap-3">
              {contact.whatsappNumber ? (
                <a
                  href={whatsappUrl(contact.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-ocean-800 rounded-lg hover:bg-ocean-700 transition-colors"
                  aria-label="WhatsApp"
                >
                  <MessageCircle className="w-5 h-5" />
                </a>
              ) : null}
              {contact.instagramUrl ? (
                <a
                  href={contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-ocean-800 rounded-lg hover:bg-ocean-700 transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              ) : null}
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-lg mb-4">Navegación</h4>
            <ul className="space-y-2">
              {navegacion.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className="text-ocean-200 hover:text-white transition-colors text-sm">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-lg mb-4">Servicios</h4>
            <ul className="space-y-2">
              {footer.services.map((service) => (
                <li key={service}>
                  <a href="#menu" className="text-ocean-200 hover:text-white transition-colors text-sm">
                    {service}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-lg mb-4">Contacto</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-ocean-400 mt-0.5" />
                <div>
                  <p className="text-ocean-200 text-sm">{contact.address}</p>
                  <p className="text-ocean-300 text-xs">{contact.addressDetail}</p>
                </div>
              </div>
              {contact.phone ? (
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-5 h-5 text-ocean-400" />
                  <p className="text-ocean-200 text-sm">{contact.phone}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-ocean-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-ocean-300 text-sm text-center md:text-left">
              © {currentYear} {brand.name}. Todos los derechos reservados.
            </p>
            <div className="flex items-center gap-4 text-ocean-300 text-sm">
              <span className="flex items-center gap-1">
                <span>Hecho con</span>
                <Heart className="w-4 h-4 text-coral-500 fill-current" />
                <span>en Mejillones, Chile</span>
              </span>
              <a
                href="#admin"
                className="inline-flex items-center gap-1 text-ocean-400/70 hover:text-white transition-colors"
                title="Administrar sitio"
              >
                <Lock className="w-3.5 h-3.5" />
                <span className="sr-only">Administrar</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
