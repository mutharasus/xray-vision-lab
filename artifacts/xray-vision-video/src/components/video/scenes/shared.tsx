import type { CSSProperties } from 'react';
export const B = import.meta.env.BASE_URL;
export const img = (obj: string, f: string) => `${B}data/${obj}/${f}`;
export const BAND_COLORS = ['#ff3b4f', '#3dff7a', '#3d7bff'];
export const BANDS = ['low.png', 'med.png', 'high.png'];

export function Band({ obj, band, color, gray = 0, style }: { obj: string; band: string; color: string; gray?: number; style?: CSSProperties }) {
  return (
    <div style={{ position: 'absolute', inset: 0, isolation: 'isolate', mixBlendMode: 'screen', ...style }}>
      <img src={img(obj, band)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      <div style={{ position: 'absolute', inset: 0, background: color, mixBlendMode: 'multiply', opacity: 1 - gray }} />
    </div>
  );
}

export function Composite({ obj, style }: { obj: string; style?: CSSProperties }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000', isolation: 'isolate', ...style }}>
      {BANDS.map((b, i) => <Band key={b} obj={obj} band={b} color={BAND_COLORS[i]} />)}
    </div>
  );
}

export const exitFade = { opacity: 0, transition: { duration: 0.5 } };
