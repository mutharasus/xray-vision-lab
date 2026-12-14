import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import { Composite, img } from './shared';
const HIST = Array.from({ length: 48 }, (_, i) => Math.max(0.04, Math.exp(-((i - 9) ** 2) / 40) + 0.25 * Math.exp(-((i - 26) ** 2) / 120) + ((i * 37) % 11) / 90));
const SL = [
  { n: 'Black Point', v: [8, 22, 18], c: '#ff3b4f' },
  { n: 'Midtone Gamma', v: [50, 50, 68], c: '#3dff7a' },
  { n: 'White Point', v: [96, 70, 62], c: '#3d7bff' },
];
export function TuneScene() {
  const [p, setP] = useState(0);
  useSceneTimer([{ time: 1300, callback: () => setP(1) }, { time: 2800, callback: () => setP(2) }, { time: 4200, callback: () => setP(3) }]);
  const s = Math.min(p, 2);
  const color = p >= 1;
  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.5 } }} transition={{ duration: 0.6 }}>
      <div className="fd absolute" style={{ left: '5vw', top: '5vh', fontSize: '3.6vw', fontWeight: 800 }}>Tune it like a real astronomer.</div>
      <div className="absolute" style={{ left: '5vw', top: '17vh', width: '50vw', height: '76vh', borderRadius: '1.4vw', overflow: 'hidden', border: '1px solid #262b4a' }}>
        <motion.div className="absolute inset-0" animate={{ filter: `contrast(${[1, 1.35, 1.6][s]}) brightness(${[0.9, 1.1, 1.3][s]})`, scale: 1 + p * 0.04 }} transition={{ duration: 0.8 }}>
          <img src={img('tarantula', 'low.png')} className="absolute inset-0 w-full h-full object-cover" />
          <motion.div className="absolute inset-0" animate={{ opacity: color ? 1 : 0 }} transition={{ duration: 0.6 }}><Composite obj="tarantula" /></motion.div>
          <motion.div className="absolute inset-0" animate={{ backdropFilter: p >= 3 ? 'blur(2px)' : 'blur(0px)' }} />
        </motion.div>
        <div className="fm absolute" style={{ left: '1.4vw', top: '1.4vw', fontSize: '1vw', background: '#070915cc', padding: '0.5vw 0.9vw', borderRadius: 99, color: 'var(--color-accent)' }}>Tarantula Nebula · 30 Dor</div>
      </div>
      <div className="absolute" style={{ left: '58vw', top: '17vh', width: '37vw', height: '76vh', borderRadius: '1.4vw', background: 'linear-gradient(180deg,#121633,#0b0e22)', border: '1px solid #262b4a', padding: '2vw' }}>
        <div className="flex" style={{ gap: '0.6vw', marginBottom: '2vh' }}>
          {['Raw', 'False color'].map((t, i) => (
            <div key={t} className="fm" style={{ fontSize: '1vw', padding: '0.6vw 1.2vw', borderRadius: 99, transition: 'all .4s', background: (i === 1) === color ? 'var(--color-primary)' : '#1d2242', color: (i === 1) === color ? '#070915' : '#a3a8c6' }}>{t}</div>
          ))}
        </div>
        <div className="flex items-end" style={{ height: '18vh', gap: '0.15vw', borderBottom: '1px solid #262b4a' }}>
          {HIST.map((h, i) => (
            <motion.div key={i} style={{ flex: 1, background: i / 48 * 100 < SL[0].v[s] || i / 48 * 100 > SL[2].v[s] ? '#2a2f52' : 'var(--color-accent)', transformOrigin: 'bottom', height: `${Math.min(1, h) * 100}%` }}
              initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 + i * 0.01 }} />
          ))}
        </div>
        {SL.map((sl) => (
          <div key={sl.n} style={{ marginTop: '3.2vh' }}>
            <div className="flex justify-between fm" style={{ fontSize: '1vw', color: '#a3a8c6' }}><span>{sl.n}</span><span style={{ color: sl.c }}>{(sl.v[s] / 100).toFixed(2)}</span></div>
            <div className="relative" style={{ height: '0.6vh', background: '#232849', borderRadius: 99, marginTop: '1.4vh' }}>
              <motion.div className="absolute" style={{ top: 0, bottom: 0, left: 0, width: '100%', background: sl.c, borderRadius: 99, transformOrigin: 'left' }} animate={{ scaleX: sl.v[s] / 100 }} transition={{ type: 'spring', stiffness: 80, damping: 15 }} />
              <motion.div className="absolute" style={{ top: '-1.1vh', width: '2.8vh', height: '2.8vh', marginLeft: '-1.4vh', borderRadius: '50%', background: '#f4ecd8', border: `3px solid ${sl.c}` }} animate={{ left: `${sl.v[s]}%` }} transition={{ type: 'spring', stiffness: 80, damping: 15 }} />
            </div>
          </div>
        ))}
        <div className="flex items-center fm" style={{ marginTop: '4.5vh', gap: '1vw', fontSize: '1.1vw' }}>
          <motion.div style={{ width: '2.4vw', height: '1.3vw', borderRadius: 99, position: 'relative' }} animate={{ background: p >= 3 ? '#f8c83a' : '#232849' }}>
            <motion.div style={{ position: 'absolute', top: '0.15vw', width: '1vw', height: '1vw', borderRadius: '50%', background: '#f4ecd8' }} animate={{ left: p >= 3 ? '1.25vw' : '0.15vw' }} />
          </motion.div>
          <span style={{ color: p >= 3 ? '#f4ecd8' : '#6d7296' }}>Smooth photon noise</span>
        </div>
      </div>
    </motion.div>
  );
}
