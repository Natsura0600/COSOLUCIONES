import type { CSSProperties } from 'react';

const COLORS = ['#ffc21a', '#ff5a4d', '#7ee0a4', '#fff3d1', '#ffc21a', '#6db8ff'];
const COUNT = 18;

/** Guirnalda de luces que cuelga debajo del menú arriba del todo y se va con el scroll. */
export function Lights() {
  return (
    <div aria-hidden="true" className="xmas-lights">
      {Array.from({ length: COUNT }, (_, k) => {
        const style = {
          '--c': COLORS[k % COLORS.length],
          '--t': `${((k * 7) % 11) * -0.27}s`,
        } as CSSProperties;
        return (
          <span key={k} style={style}>
            <b />
          </span>
        );
      })}
    </div>
  );
}
