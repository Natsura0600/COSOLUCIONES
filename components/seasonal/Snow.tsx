import type { CSSProperties } from 'react';

const FLAKES = 34;

/** Copos fijos y livianos: solo CSS (sin JavaScript), posiciones calculadas, sin saltos entre servidor y cliente. */
export function Snow() {
  return (
    <div aria-hidden="true" className="xmas-snow">
      {Array.from({ length: FLAKES }, (_, k) => {
        const style = {
          '--x': `${(k * 37 + 11) % 100}%`,
          '--s': `${3 + ((k * 7) % 5)}px`,
          '--d': `${12 + ((k * 5) % 10)}s`,
          '--t': `-${((k * 37) % 140) / 10}s`,
          '--w': `${(((k * 13) % 7) - 3) * 16}px`,
          '--o': `${0.35 + ((k * 3) % 4) * 0.12}`,
        } as CSSProperties;
        return <i key={k} style={style} />;
      })}
    </div>
  );
}
