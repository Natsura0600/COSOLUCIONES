import Image from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { site, technologies } from '@/lib/site';

/** Presentación personal, con la foto del fundador. */
export function About({ kicker = '06 · El estudio', full = false }: { kicker?: string; full?: boolean }) {
  return (
    <section id="estudio" aria-labelledby="estudio-title" className="border-line border-t py-20 md:py-28">
      <div className="wrap grid gap-10 md:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] md:gap-16">
        <Reveal>
          <p className="kicker">{kicker}</p>
          <figure className="relative mt-8 w-full max-w-[16rem] md:max-w-[18rem]">
            {/* La esquina de marca: arriba a la izquierda y abajo a la derecha, como el marco del logo */}
            <span
              aria-hidden="true"
              className="border-accent/70 pointer-events-none absolute -top-3 -left-3 h-2/3 w-2/3 rounded-tl-[1.75rem] border-t-2 border-l-2"
            />
            <span
              aria-hidden="true"
              className="border-accent/70 pointer-events-none absolute -right-3 -bottom-3 h-2/3 w-2/3 rounded-br-[1.75rem] border-r-2 border-b-2"
            />
            <div className="rounded-marca bg-surface relative overflow-hidden">
              <Image
                src="/octavio-2.webp"
                alt={`${site.founder.name}, fundador de ${site.name}`}
                width={720}
                height={900}
                sizes="(min-width: 768px) 288px, 256px"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="mt-5 text-sm">
              <strong className="block">{site.founder.name}</strong>
              <span className="text-muted">
                Fundador · {site.city}, {site.region}
              </span>
            </figcaption>
          </figure>
        </Reveal>
        <Reveal className="min-w-0">
          <h2 id="estudio-title" className="text-h2 font-extrabold">
            Hola, soy {site.founder.name.split(' ')[0]}.{' '}
            <span className="hl">Del otro lado hay una persona.</span>
          </h2>
          <div className="text-muted mt-6 grid max-w-[62ch] gap-4 md:text-lg">
            <p>
              Soy <strong className="text-fg">{site.founder.name}</strong>, desarrollador web y fundador de{' '}
              {site.name}. Trabajo desde {site.city} con comercios, profesionales e instituciones que
              necesitan una web que funcione, no un folleto más.
            </p>
            <p>
              Diseño y programo cada proyecto de punta a punta, así que hablás siempre con quien lo construye.
              Por ejemplo, el sistema de reservas de{' '}
              <Link href="/proyectos/menotti" className="text-fg underline underline-offset-3">
                M10 Canchas de Fútbol
              </Link>
              : turnos online, agenda, caja y avisos al celular, todo en un mismo panel.
            </p>
            {full ? (
              <p>
                Mi forma de trabajar es simple: entender bien qué necesita tu negocio, mostrarte avances
                reales en tu celular y quedarme después de publicar, para que la web siga sirviendo mientras
                crecés.
              </p>
            ) : null}
          </div>
          <div className="mt-10">
            <h3 className="kicker">Con qué trabajo</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {technologies.map((t) => (
                <li key={t} className="border-line rounded-full border px-3.5 py-1.5 text-sm">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
