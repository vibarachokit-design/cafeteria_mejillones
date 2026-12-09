import { useEffect, useRef, useState } from 'react';
import { Anchor, Heart, Award, Users, Coffee, Waves } from 'lucide-react';
import { useContent } from '@/context/ContentContext';
import { resolveImage } from '@/content/images';

const statIcons = [Heart, Users, Coffee, Award];

const About = () => {
  const { content } = useContent();
  const about = content.about;
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  if (!about.enabled) return null;

  return (
    <section id="nosotros" ref={sectionRef} className="hidden md:block py-20 bg-white relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-ocean-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-sand-200/50 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="section-padding max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image Side */}
          <div className={`relative transition-all duration-1000 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
            <div className="relative">
              {/* Main Image */}
              <div className="rounded-3xl overflow-hidden shadow-ocean-lg">
                <img
                  src={resolveImage(about.image)}
                  alt={about.title}
                  className="w-full h-[500px] object-cover"
                />
              </div>

              {/* Floating Card */}
              <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-5 shadow-ocean-lg max-w-xs">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-ocean-100 rounded-lg">
                    <Anchor className="w-6 h-6 text-ocean-600" />
                  </div>
                  <div>
                    <p className="font-display font-semibold text-ocean-900">{about.cardTitle}</p>
                    <p className="text-ocean-600 text-sm">{about.cardSubtitle}</p>
                  </div>
                </div>
                <p className="text-ocean-600 text-sm">
                  {about.quote}
                </p>
                <p className="text-ocean-400 text-xs mt-2">— {content.brand.name}</p>
              </div>

              {/* Decorative Elements */}
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-ocean-500/10 rounded-full animate-pulse" />
              <div className="absolute top-1/2 -left-8 w-16 h-16 bg-coral-500/10 rounded-full animate-pulse delay-300" />
            </div>
          </div>

          {/* Content Side */}
          <div className={`transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-ocean-100 rounded-full mb-4">
              <Waves className="w-4 h-4 text-ocean-600" />
              <span className="text-ocean-700 text-sm font-medium">{about.badge}</span>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl font-bold text-ocean-900 mb-6">
              {about.title}
            </h2>

            <div className="space-y-4 text-ocean-700 mb-8">
              {about.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {about.features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-ocean-500 rounded-full" />
                  <span className="text-ocean-700 text-sm">{feature}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <a
              href={about.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-ocean-500 text-white rounded-full font-medium hover:bg-ocean-600 transition-colors duration-300"
            >
              <span>{about.ctaText}</span>
              <Waves className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20">
          {about.stats.map((stat, index) => {
            const Icon = statIcons[index % statIcons.length];
            return (
              <div
                key={index}
                className={`text-center p-6 bg-ocean-50/50 rounded-2xl transition-all duration-700 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${500 + index * 100}ms` }}
              >
                <div className="inline-flex p-3 bg-ocean-100 rounded-xl mb-4">
                  <Icon className="w-6 h-6 text-ocean-600" />
                </div>
                <p className="font-display text-3xl font-bold text-ocean-900 mb-1">
                  {stat.value}
                </p>
                <p className="text-ocean-600 text-sm">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default About;



