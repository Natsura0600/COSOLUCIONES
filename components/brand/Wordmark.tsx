import { cn } from '@/lib/utils';

/** Las dos etiquetas del logo, apiladas como en el original. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('label-marca block', className)}>
      CO
      <br />
      Soluciones
    </span>
  );
}

/** El nombre en una sola línea, para el menú de arriba. */
export function WordmarkInline({ className }: { className?: string }) {
  return (
    <span className={cn('text-[1.0625rem] font-extrabold tracking-[-0.03em] whitespace-nowrap', className)}>
      CO Soluciones
    </span>
  );
}

export function Tagline({ className }: { className?: string }) {
  return (
    <span className={cn('label-marca block', className)}>
      Technology
      <br />
      &amp; Design
    </span>
  );
}
