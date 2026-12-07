import Image from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { clients } from '@/lib/site';
import { SectionHeading } from './SectionHeading';

/** Un grupo de logos. Se repite dos veces dentro de la cinta para que el giro no tenga cortes. */
function Row({ hidden = false, dup = false }: { hidden?: boolean; dup?: boolean }) {
  // Con 5 marcas un solo grupo no llena una pantalla ancha: se repite 2 veces por grupo
  const list = [...clients, ...clients];
  return (
    <ul
      className={dup ? 'logos-dup flex shrink-0 items-center' : 'flex shrink-0 items-center'}
      aria-hidden={hidden || undefined}
    >
      {list.map((c, i) => (
        <li
          key={`${c.slug}-${i}`}
          className={i >= clients.length ? 'logos-rep px-8 md:px-14' : 'px-8 md:px-14'}
        >
          <Link
            href={`/proyectos/${c.slug}`}
            tabIndex={hidden || i >= clients.length ? -1 : undefined}
            className="logo-item block rounded-lg"
            aria-label={`Ver el caso de ${c.name}`}
          >
            <Image
              src={c.logo}
              alt={i < clients.length && !hidden ? c.name : ''}
              width={c.w}
              height={c.h}
              unoptimized
              draggable={false}
              style={{ height: c.show, width: 'auto' }}
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Prueba social: los logos de los negocios que ya trabajan con una web o un sistema hecho por nosotros.
 * Cada logo lleva a su caso. Es la sección "Proyectos" del menú (#proyectos).
 */
export function ClientLogos({ kicker = '02 · Clientes' }: { kicker?: string }) {
  return (
    <section id="proyectos" aria-labelledby="proyectos-title" className="border-line border-t py-20 md:py-28">
      <div className="wrap">
        <SectionHeading
          id="proyectos-title"
          kicker={kicker}
          title={
            <>
              Marcas que <span className="hl">confiaron en nosotros.</span>
            </>
          }
          lead="Negocios y proyectos que hoy funcionan con una web o un sistema hecho por nosotros. Tocá un logo para ver cómo lo resolvimos."
          className="md:mb-12"
        />
      </div>
      <Reveal>
        <div className="logos-wall overflow-hidden py-4">
          <div className="logos-track">
            <Row />
            <Row hidden dup />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
