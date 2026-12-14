import { motion } from 'framer-motion';
import { img, exitFade } from './shared';
const words = "Space is hiding light you can't see.".split(' ');
export function OpenScene() {
  return (
    <motion.div className="absolute inset-0" exit={exitFade}>
      <motion.img src={img('cas-a', 'low.png')} className="absolute" style={{ left: '8vw', top: '12vh', height: '76vh', width: '76vh', borderRadius: '50%' }}
        initial={{ opacity: 0, scale: 1 }} animate={{ opacity: 1, scale: 1.08 }} transition={{ opacity: { duration: 1.2 }, scale: { duration: 4, ease: 'linear' } }} />
      <motion.div className="fm absolute" style={{ left: '5vw', top: '6vh', fontSize: '1.6vw', color: 'var(--color-accent)' }}
        initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>Chandra / 0.5–1.5 keV / Cas A</motion.div>
      <div className="fd absolute" style={{ left: '52vw', top: '28vh', width: '42vw', fontSize: '5.8vw', lineHeight: 1, fontWeight: 800 }}>
        {words.map((w, i) => (
          <motion.span key={i} style={{ display: 'inline-block', marginRight: '1.4vw', color: i === 3 ? 'var(--color-primary)' : undefined }}
            initial={{ opacity: 0, y: '0.5em', filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.9 + i * 0.22, duration: 0.5 }}>{w}</motion.span>
        ))}
      </div>
    </motion.div>
  );
}
