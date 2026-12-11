import Image from 'next/image';
import Link from 'next/link';
import { Star } from '@/components/brand/Star';
import { WordmarkInline } from '@/components/brand/Wordmark';
import { Button } from '@/components/ui/button';
import { christmas } from '@/lib/season';
import { site, whatsappUrl } from '@/lib/site';
import { MobileNav } from './MobileNav';
import { NavLinks } from './NavLinks';
import { ThemeToggle } from './ThemeToggle';

/**
 * Menú fijo. El contenedor deja pasar los clics (pointer-events-none) y solo la barra los recibe: arriba del todo
 * es completa y a lo ancho; al bajar se transforma en una ventana ovalada flotante (ver .nav-shell en globals.css).
 */
export function Header() {
  return (
    <header className="site-header pointer-events-none fixed inset-x-0 top-0 z-40">
      <div className="nav-shell pointer-events-auto mx-auto flex items-center justify-between gap-4">
        <Link href="/" className="nav-logo flex items-center gap-3" aria-label={`${site.name}, inicio`}>
          <span className="relative inline-flex">
            <Star className="size-8" />
            {christmas ? (
              <Image src="/brand/gorro.webp" alt="" width={240} height={168} className="nav-hat" />
            ) : null}
          </span>
          <WordmarkInline />
        </Link>
        <nav aria-label="Principal" className="hidden md:block">
          <NavLinks indicator className="flex items-center gap-1 text-sm font-semibold" />
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden md:inline-flex" />
          <Button asChild size="sm" className="hidden lg:inline-flex">
            <a
              href={whatsappUrl('Hola, quiero una página web para mi negocio')}
              target="_blank"
              rel="noopener noreferrer"
            >
              Escribinos por WhatsApp
            </a>
          </Button>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
