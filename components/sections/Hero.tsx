import { MessageCircle } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Star } from '@/components/brand/Star';
import { Button } from '@/components/ui/button';
import { site, whatsappUrl } from '@/lib/site';
import { PhotoGlobe } from './PhotoGlobe';

const i = (n: number) => ({ '--i': n }) as CSSProperties;

/**
 * Portada: una columna centrada con la propuesta y una sola acción (WhatsApp), y debajo un globo de capturas de
 * nuestros trabajos que asoma por la mitad de la pantalla y gira al hacer scroll.
 */
export function Hero({ projectCount }: { projectCount: number }) {
  const trust = [
    `${projectCount} proyectos en producción`,
    `Respuesta en ${site.responseTime}`,
    'Hablás con quien lo construye',
  ];
  return (
    <section aria-labelledby="hero-title" className="hero relative isolate overflow-x-clip">
      <div className="wrap pt-24 text-center">
        <p className="kicker fade-up" style={i(0)}>
          <span
            className="bg-accent pulse-dot mr-2 inline-block size-2 rounded-full align-middle"
            aria-hidden="true"
          />
          Diseño y desarrollo web · {site.city}, {site.region}
        </p>
        <h1
          id="hero-title"
          className="mx-auto mt-5 max-w-[24ch] text-[clamp(2.1rem,4.7vw,4.4rem)] leading-[1] font-extrabold tracking-[-0.045em] text-balance"
        >
          <span className="line-mask">
            <span style={i(0)}>Webs y sistemas que hacen</span>
          </span>
          <span className="line-mask">
            <span style={i(1)}>
              <span className="hl">trabajar a tu negocio.</span>
            </span>
          </span>
        </h1>
        <p className="text-muted fade-up mx-auto mt-5 max-w-[56ch] md:mt-6 md:text-lg" style={i(2)}>
          Páginas que consiguen clientes, turnos online que se toman solos y sistemas a medida. Diseñados y
          programados desde {site.city}, para negocios de todo el país.
        </p>
        <div className="fade-up mt-7 flex justify-center md:mt-8" style={i(3)}>
          <Button asChild>
            <a
              href={whatsappUrl('Hola, quiero una página web para mi negocio')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle aria-hidden="true" /> Escribinos por WhatsApp
            </a>
          </Button>
        </div>
      </div>
      <div className="hero-globe">
        <PhotoGlobe />
      </div>
      <div className="wrap pb-10 text-center md:pb-14">
        <ul className="text-muted mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          {trust.map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Star className="text-accent-ink size-3.5" />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
