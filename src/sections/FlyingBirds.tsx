import type { CSSProperties } from 'react';

type Bird = {
  kind: 'gaviotin' | 'gaviota';
  size: number; // px por cuadro
  top: number; // % del alto de la pantalla
  duration: number; // s para cruzar la pantalla
  delay: number; // s (negativo = ya va volando al cargar)
  flap: number; // s por ciclo de aleteo
  opacity: number;
  bob: number; // s del vaivén vertical
};

const SPRITES = {
  gaviotin: { src: 'aves/gaviotin-vuelo.webp', frames: 6 },
  gaviota: { src: 'aves/gaviota-vuelo.webp', frames: 4 },
} as const;

// Distribución fija (sin aleatoriedad) para que el fondo sea siempre armónico.
// Los más pequeños y transparentes parecen más lejanos y van más lento.
const BIRDS: Bird[] = [
  { kind: 'gaviotin', size: 72, top: 14, duration: 26, delay: -4, flap: 0.7, opacity: 0.75, bob: 5 },
  { kind: 'gaviotin', size: 44, top: 32, duration: 38, delay: -20, flap: 0.6, opacity: 0.45, bob: 6.5 },
  { kind: 'gaviota', size: 84, top: 58, duration: 31, delay: -12, flap: 1.1, opacity: 0.6, bob: 7 },
  { kind: 'gaviotin', size: 56, top: 76, duration: 30, delay: -27, flap: 0.65, opacity: 0.55, bob: 5.5 },
  { kind: 'gaviota', size: 52, top: 22, duration: 44, delay: -33, flap: 1.0, opacity: 0.35, bob: 8 },
  { kind: 'gaviotin', size: 36, top: 48, duration: 48, delay: -9, flap: 0.55, opacity: 0.3, bob: 6 },
  { kind: 'gaviota', size: 64, top: 86, duration: 36, delay: -2, flap: 1.05, opacity: 0.45, bob: 7.5 },
];

/** Fondo decorativo: gaviotines y gaviotas cruzando el cielo detrás de la carta. */
const FlyingBirds = () => (
  <div aria-hidden="true" className="birds-sky">
    {BIRDS.map((bird, index) => {
      const sprite = SPRITES[bird.kind];
      const style = {
        '--size': `${bird.size}px`,
        '--frames': sprite.frames,
        top: `${bird.top}%`,
        opacity: bird.opacity,
        animationDuration: `${bird.duration}s, ${bird.bob}s`,
        animationDelay: `${bird.delay}s, ${bird.delay / 3}s`,
      } as CSSProperties;
      return (
        <div key={index} className="bird" style={style}>
          <div
            className="bird-sprite"
            style={{
              backgroundImage: `url(${import.meta.env.BASE_URL}${sprite.src})`,
              animationDuration: `${bird.flap}s`,
              animationTimingFunction: `steps(${sprite.frames})`,
            }}
          />
        </div>
      );
    })}
  </div>
);

export default FlyingBirds;
