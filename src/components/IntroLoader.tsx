import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export function IntroLoader({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<'counting' | 'exit' | 'gone'>('counting');
  const firedRef = useRef(false);

  useEffect(() => {
    if (phase === 'counting') {
      const start = performance.now();
      const duration = 1700;
      let raf: number;
      const tick = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        setCount(Math.round((1 - Math.pow(1 - p, 3)) * 100));
        if (p < 1) raf = requestAnimationFrame(tick);
        else setTimeout(() => setPhase('exit'), 220);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }
    if (phase === 'exit') {
      const t = setTimeout(() => {
        setPhase('gone');
        if (!firedRef.current) {
          firedRef.current = true;
          onComplete();
        }
      }, 820);
      return () => clearTimeout(t);
    }
  }, [phase, onComplete]);

  if (phase === 'gone') return null;

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-dark"
      initial={{ y: 0 }}
      animate={{ y: phase === 'exit' ? '-100%' : 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="text-center px-6">
        <motion.div
          className="font-mono text-6xl sm:text-8xl font-bold text-white tabular-nums"
          animate={{ opacity: phase === 'exit' ? 0 : 1 }}
          transition={{ duration: 0.4 }}
        >
          {String(count).padStart(3, '0')}
        </motion.div>
        <div className="mt-5 text-xs sm:text-sm tracking-[0.4em] uppercase text-brand-cyan font-semibold">
          OcuNano
        </div>
        <div className="mx-auto mt-6 h-px w-44 sm:w-56 bg-brand-blue/30 overflow-hidden">
          <motion.div
            className="h-full bg-brand-blue"
            animate={{ width: `${count}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
      </div>
    </motion.div>
  );
}
