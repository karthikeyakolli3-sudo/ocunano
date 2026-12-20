import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function LineReveal({
  lines,
  className = '',
  lineClassName = '',
  delay = 0,
  stagger = 0.12,
}: {
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <div className={className}>{lines.map((l, i) => <div key={i} className={lineClassName}>{l}</div>)}</div>;
  }
  return (
    <div className={className}>
      {lines.map((line, i) => (
        <div key={i} className="overflow-hidden">
          <motion.div
            className={lineClassName}
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.8, delay: delay + i * stagger, ease: [0.22, 1, 0.36, 1] }}
          >
            {line}
          </motion.div>
        </div>
      ))}
    </div>
  );
}
