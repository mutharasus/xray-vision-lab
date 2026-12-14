import { motion } from 'framer-motion';
import { Composite } from './shared';
export function EndScene() {
  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 3.95, times: [0, 0.12, 0.85, 1] }}>
      <motion.div className="absolute" style={{ left: '50%', top: '50%', width: '110vh', height: '110vh', marginLeft: '-55vh', marginTop: '-55vh', borderRadius: '50%', overflow: 'hidden', opacity: 0.55 }} initial={{ scale: 0.6, rotate: -10 }} animate={{ scale: 1.1, rotate: 0 }} transition={{ duration: 4, ease: 'easeOut' }}>
        <Composite obj="cas-a" />
      </motion.div>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <motion.div className="fm" style={{ fontSize: '1.4vw', color: 'var(--color-accent)' }} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>Real NASA Chandra data · in your browser</motion.div>
        <motion.div className="fd" style={{ fontSize: '9vw', fontWeight: 800, lineHeight: 1, marginTop: '2vh', textShadow: '0 0 4vw #070915' }} initial={{ opacity: 0, scale: 1.2, letterSpacing: '0.1em' }} animate={{ opacity: 1, scale: 1, letterSpacing: '-0.03em' }} transition={{ delay: 0.2, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}>
          X-Ray Vision <span style={{ color: 'var(--color-primary)' }}>Lab</span>
        </motion.div>
        <motion.div style={{ fontSize: '2.2vw', marginTop: '2.5vh' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>See into space. Built for young explorers.</motion.div>
      </div>
      <motion.div className="fm absolute text-center" style={{ left: 0, right: 0, bottom: '4vh', fontSize: '1.05vw', lineHeight: 1.8, color: '#c9cde6', letterSpacing: '0.06em', textTransform: 'none' }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }}>
        <div style={{ display: 'inline-block', background: '#070915d9', padding: '0.8vh 1.6vw', borderRadius: '0.8vw' }}>
          <div>X-ray data &amp; images: NASA / CXC / SAO Chandra X-ray Observatory (OpenFITS)</div>
          <div>Inspired by Science Buddies: X-Ray Vision: Seeing Into Space (Ben Finio, PhD)</div>
        </div>
      </motion.div>
    </motion.div>
  );
}
