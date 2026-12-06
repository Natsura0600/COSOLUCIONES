import { pageMetadata } from '@/lib/seo';
import { site, whatsappUrl } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Aviso legal',
  description: `Quién está detrás de ${site.name}, condiciones de uso del sitio, propiedad intelectual y ley aplicable.`,
  path: '/legal',
});

const UPDATED = '6 de diciembre de 2026';

export default function LegalPage() {
  return (
    <section className="wrap pt-14 pb-24 md:pt-20">
      <div className="prose-caso">
        <p className="kicker">Legal</p>
        <h1 className="text-h2 mt-4 font-extrabold">Aviso legal</h1>
        <p>Última actualización: {UPDATED}.</p>

        <h2>Titular del sitio</h2>
        <p>
          Este sitio pertenece a <strong>{site.name}</strong>, estudio de diseño y desarrollo web de{' '}
          {site.founder.name}, con base en {site.city}, {site.region}, Argentina. Podés contactarnos por{' '}
          <a href={whatsappUrl()}>WhatsApp al {site.whatsapp.display}</a>.
        </p>

        <h2>Para qué es este sitio</h2>
        <p>
          Presentar nuestros servicios de páginas web, sistemas a medida, automatizaciones y redes, mostrar
          trabajos realizados y recibir consultas. Usarlo es gratis y no hace falta registrarse.
        </p>

        <h2>Presupuestos y contrataciones</h2>
        <p>
          En el sitio no se venden servicios ni se cobran pagos. Cada trabajo se cotiza con un presupuesto
          escrito, con su alcance, precio, plazos y validez, y se contrata recién cuando el cliente lo acepta.
          Lo que se muestra en el sitio es informativo y no es una oferta vinculante.
        </p>

        <h2>Propiedad intelectual</h2>
        <p>
          Los textos, el diseño, el logo y el código de este sitio son de {site.name}. Las capturas, nombres y
          marcas de los proyectos del portfolio pertenecen a sus respectivos clientes y se muestran como
          muestra del trabajo realizado.
        </p>

        <h2>Enlaces a otros sitios</h2>
        <p>
          Algunos enlaces llevan a sitios de clientes o de terceros (por ejemplo, WhatsApp o Google). No somos
          responsables de su contenido ni de sus políticas.
        </p>

        <h2>Responsabilidad</h2>
        <p>
          Cuidamos que la información esté actualizada y que el sitio funcione sin interrupciones, pero puede
          haber errores u omisiones. Si encontrás algo, avisanos y lo corregimos.
        </p>

        <h2>Datos personales</h2>
        <p>
          Cómo tratamos los datos que nos dejás está en la <a href="/privacidad">política de privacidad</a>.
        </p>

        <h2>Ley aplicable</h2>
        <p>Este sitio y su uso se rigen por las leyes de la República Argentina.</p>
      </div>
    </section>
  );
}
