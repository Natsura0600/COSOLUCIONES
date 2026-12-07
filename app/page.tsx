import { SectionIndex } from '@/components/layout/SectionIndex';
import { About } from '@/components/sections/About';
import { Faq } from '@/components/sections/Faq';
import { Hero } from '@/components/sections/Hero';
import { ClientLogos } from '@/components/sections/ClientLogos';
import { Solutions } from '@/components/sections/Solutions';
import { Testimonials } from '@/components/sections/Testimonials';
import { JsonLd } from '@/components/seo/JsonLd';
import { getProjects } from '@/lib/projects';
import { faqJsonLd } from '@/lib/seo';

/**
 * Inicio, pensado para vender en pocos pasos:
 * qué hacemos → qué necesita tu negocio (con su WhatsApp) → marcas que confiaron → quién está detrás → dudas.
 * El contacto está en la portada, en cada solución y en el pie.
 */
export default async function HomePage() {
  const projects = await getProjects();

  return (
    <>
      <Hero projectCount={projects.length} />
      <Solutions />
      <ClientLogos />
      <About kicker="03 · El estudio" />
      <Testimonials />
      <Faq />
      <SectionIndex
        items={[
          { id: 'hero-title', label: 'Inicio' },
          { id: 'soluciones-title', label: 'Soluciones' },
          { id: 'estudio-title', label: 'Estudio' },
          { id: 'faq-title', label: 'Preguntas' },
        ]}
      />
      <JsonLd data={faqJsonLd()} />
    </>
  );
}
