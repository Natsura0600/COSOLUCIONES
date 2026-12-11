import type { ComponentProps } from 'react';

/** Gorro de Papá Noel para apoyar sobre la estrella del logo. */
export function SantaHat(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 48 40" aria-hidden="true" {...props}>
      <path d="M6 30C8 12 20 2 38 6c-6 3-8 8-8 14l-1 10z" fill="#e0342b" />
      <path
        d="M6 30C8 12 20 2 38 6c-6 3-8 8-8 14"
        fill="none"
        stroke="#a82019"
        strokeWidth="1.2"
        opacity=".5"
      />
      <rect x="3" y="27" width="30" height="9" rx="4.5" fill="#fff" stroke="#c9c6c0" strokeWidth=".8" />
      <circle cx="39" cy="7" r="5" fill="#fff" stroke="#c9c6c0" strokeWidth=".8" />
    </svg>
  );
}
