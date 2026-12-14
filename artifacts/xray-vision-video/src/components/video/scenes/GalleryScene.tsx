import { motion } from 'framer-motion';
import { Composite } from './shared';
const OBJS = [['cas-a', 'Cassiopeia A', 'Supernova remnant'], ['orion', 'Orion Nebula', 'Stellar nursery'], ['centaurus-a', 'Centaurus A', 'Black hole jet'], ['tarantula', 'Tarantula Nebula', 'Giant nebula'], ['cosmic-hand', 'Cosmic Hand', 'Pulsar']];
const SPEC = ['Radio', 'Microwave', 'Infrared', 'Visible', 'UV', 'X-ray', 'Gamma'];
export function GalleryScene() {
  return (
    <motion.div className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.5 } }}>
      <motion.div className="fd absolute" style={{ left: '5vw', top: '5vh', fontSize: '3.6vw', fontWeight: 800, width: '70vw', lineHeight: 1.05 }} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }}>
        Save it. Remix it. <span style={{ color: 'var(--color-accent)' }}>Log it in your Lab Notebook.</span>
      </motion.div>
      <motion.div className="absolute flex" style={{ top: '26vh', left: '5vw', gap: '1.6vw' }} initial={{ x: '6vw' }} animate={{ x: '-4vw' }} transition={{ duration: 5, ease: 'linear' }}>
        {OBJS.map(([k, n, t], i) => (
          <motion.div key={k} style={{ width: '20vw' }} initial={{ opacity: 0, y: 80, rotate: 4 }} animate={{ opacity: 1, y: i % 2 ? '5vh' : 0, rotate: 0 }} transition={{ delay: 0.15 + i * 0.14, type: 'spring', stiffness: 90, damping: 14 }}>
            <div className="relative" style={{ width: '20vw', height: '20vw', borderRadius: '1.2vw', overflow: 'hidden', border: '1px solid #262b4a' }}><Composite obj={k} /></div>
            <div className="fd" style={{ fontSize: '1.7vw', fontWeight: 700, marginTop: '1.2vh' }}>{n}</div>
            <div className="fm" style={{ fontSize: '0.95vw', color: '#a3a8c6' }}>{t}</div>
          </motion.div>
        ))}
      </motion.div>
      <div className="absolute flex" style={{ left: '5vw', right: '5vw', bottom: '5vh', height: '5vh', borderRadius: 99, overflow: 'hidden', background: 'linear-gradient(90deg,#3a1a5a,#7a2a6a,#e05040,#f8c83a,#2ee8dc,#3d7bff,#9b5cff)' }}>
        {SPEC.map((s) => <div key={s} className="fm flex-1 flex items-center justify-center" style={{ fontSize: '1vw', color: '#070915', fontWeight: 700 }}>{s}</div>)}
        <motion.div className="absolute" style={{ top: 0, bottom: 0, width: `${100 / 7}%`, border: '3px solid #f4ecd8', borderRadius: 99 }} initial={{ left: '0%' }} animate={{ left: `${500 / 7}%` }} transition={{ delay: 1, duration: 2, ease: [0.6, 0, 0.2, 1] }} />
      </div>
    </motion.div>
  );
}
