import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import { Band, BANDS, BAND_COLORS } from './shared';
const LABELS = ['LOW · 0.5–1.5 keV', 'MED · 1.5–2.5 keV', 'HIGH · 2.5–8 keV'];
export function BandsScene() {
  const [phase, setPhase] = useState(0);
  useSceneTimer([{ time: 500, callback: () => setPhase(1) }, { time: 1700, callback: () => setPhase(2) }, { time: 3700, callback: () => setPhase(3) }]);
  const xs = phase === 0 || phase === 3 ? [0, 0, 0] : [-31, 0, 31];
  return (
    <motion.div className="absolute inset-0" exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.5 } }}>
      <div className="absolute" style={{ left: 0, right: 0, top: 0, bottom: 0, background: '#000', isolation: 'isolate' }}>
        {BANDS.map((b, i) => (
          <motion.div key={b} className="absolute" style={{ left: '50%', top: '50%', width: '58vh', height: '58vh', marginLeft: '-29vh', marginTop: '-34vh', borderRadius: '50%', overflow: 'hidden', mixBlendMode: 'screen' }}
            animate={{ x: `${xs[i]}vw`, scale: phase === 3 ? 1.25 : 1 }} transition={{ type: 'spring', stiffness: 70, damping: 16 }}>
            <Band obj="cas-a" band={b} color={BAND_COLORS[i]} gray={phase >= 2 ? 0 : 1} style={{ transition: 'none' }} />
          </motion.div>
        ))}
      </div>
      {BANDS.map((b, i) => (
        <motion.div key={b} className="fm absolute text-center" style={{ left: `${50 + [-31, 0, 31][i]}vw`, top: '72vh', width: '24vw', marginLeft: '-12vw', fontSize: '1.4vw', color: phase >= 2 ? BAND_COLORS[i] : '#f4ecd8' }}
          initial={{ opacity: 0 }} animate={{ opacity: phase === 1 || phase === 2 ? 1 : 0 }}>{LABELS[i]}</motion.div>
      ))}
      <motion.div className="fd absolute text-center" style={{ left: 0, right: 0, bottom: '6vh', fontSize: '4vw', fontWeight: 800 }}
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: phase === 3 ? 1 : 0, y: phase === 3 ? 0 : 30 }}>
        Three energies. Three colors. <span style={{ color: 'var(--color-primary)' }}>One exploded star.</span>
      </motion.div>
      <motion.div className="fd absolute text-center" style={{ left: 0, right: 0, top: '6vh', fontSize: '3vw', fontWeight: 700 }}
        animate={{ opacity: phase === 1 || phase === 2 ? 1 : 0 }}>{phase === 2 ? 'Give each band a color…' : 'Split the X-rays into three bands'}</motion.div>
    </motion.div>
  );
}
