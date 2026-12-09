'use client';

import { useEffect, useRef } from 'react';

/**
 * Globo de capturas de nuestros proyectos (ver components/globe/engine). El motor 3D se descarga recién cuando
 * el navegador está libre, así no compite con el título ni con las fuentes. Sin WebGL queda un disco de respaldo.
 */
export function PhotoGlobe() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stop = () => {};
    let cancelled = false;
    const boot = () => {
      import('@/components/globe/engine')
        .then(({ startGlobe }) => {
          if (cancelled || !wrap.current || !canvas.current) return;
          stop = startGlobe(wrap.current, canvas.current);
        })
        .catch(() => document.documentElement.classList.add('no-webgl'));
    };
    // Safari no tiene requestIdleCallback: ahí se usa un pequeño retraso
    const hasIdle = 'requestIdleCallback' in window;
    const handle = hasIdle
      ? window.requestIdleCallback(boot, { timeout: 1200 })
      : window.setTimeout(boot, 300);
    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      stop();
    };
  }, []);

  return (
    <div ref={wrap} className="globe-wrap">
      <div className="globe-fallback" aria-hidden="true" />
      <canvas
        ref={canvas}
        role="img"
        aria-label="Un globo que gira lento, armado con capturas de los proyectos que hicimos: turnos, reservas de canchas, sitios institucionales y juegos. Arrastralo para hacerlo girar."
      />
    </div>
  );
}
