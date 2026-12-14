import { motion } from 'framer-motion';
import { Composite, img } from './shared';
export function CompareScene() {
  const pct = ['20%', '80%', '50%'];
  return (
    <motion.div className="absolute inset-0" initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} exit={{ scale: 0.3, x: '-30vw', opacity: 0, transition: { duration: 0.5 } }} transition={{ duration: 0.55, ease: [0.7, 0, 0.2, 1] }}>
      <div className="absolute" style={{ left: '22vw', top: '4vh', width: '56vw', height: '80vh', borderRadius: '1.4vw', overflow: 'hidden', background: '#000' }}>
        <motion.div className="absolute inset-0" initial={{ scale: 1 }} animate={{ scale: 1.08 }} transition={{ duration: 4.8, ease: 'linear' }}>
          <img src={img('cosmic-hand', 'nasa.jpg')} className="absolute inset-0 w-full h-full object-cover" />
          <motion.div className="absolute inset-0" initial={{ clipPath: 'inset(0 50% 0 0)' }} animate={{ clipPath: pct.map((p) => `inset(0 calc(100% - ${p}) 0 0)`) }} transition={{ duration: 3.6, delay: 0.5, times: [0, 0.5, 1], ease: 'easeInOut' }}>
            <Composite obj="cosmic-hand" />
          </motion.div>
        </motion.div>
        <motion.div className="absolute" style={{ top: 0, bottom: 0, width: 4, marginLeft: -2, background: 'var(--color-primary)' }} initial={{ left: '50%' }} animate={{ left: pct }} transition={{ duration: 3.6, delay: 0.5, times: [0, 0.5, 1], ease: 'easeInOut' }} />
        <div className="fm absolute" style={{ left: '1.2vw', top: '1.2vw', fontSize: '1.1vw', background: '#070915cc', padding: '0.5vw 0.9vw', borderRadius: 99 }}>Your image</div>
        <div className="fm absolute" style={{ right: '1.2vw', top: '1.2vw', fontSize: '1.1vw', background: '#070915cc', padding: '0.5vw 0.9vw', borderRadius: 99, color: 'var(--color-primary)' }}>NASA Chandra</div>
        <div className="fm absolute" style={{ right: '1.2vw', bottom: '1.2vw', fontSize: '0.85vw', letterSpacing: '0.04em', textTransform: 'none', background: '#070915cc', padding: '0.4vw 0.8vw', borderRadius: 99, color: '#c9cde6' }}>Credit: NASA/CXC/SAO/P.Slane et al.</div>
      </div>
      <motion.div className="fd absolute text-center" style={{ left: 0, right: 0, bottom: '3vh', fontSize: '3.6vw', fontWeight: 800 }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        Check your work against <span style={{ color: 'var(--color-primary)' }}>NASA.</span>
      </motion.div>
      <motion.div className="fm absolute" style={{ left: '4vw', top: '40vh', width: '15vw', fontSize: '1.1vw', color: '#a3a8c6', lineHeight: 1.6 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>PSR B1509-58<br /><span style={{ color: 'var(--color-accent)' }}>The Cosmic Hand</span></motion.div>
    </motion.div>
  );
}
