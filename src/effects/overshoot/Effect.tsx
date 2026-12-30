import { motion } from 'motion/react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration } from '../../tokens/generated/tokens';
import './Effect.css';

export function Overshoot() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="overshoot">
      <div className="overshoot__track" aria-hidden="true">
        <span className="overshoot__peak" />
        <motion.span
          className="overshoot__block"
          // Percentages are of the block's own width. The target is three widths away.
          initial={reducedMotion ? false : { x: '-300%' }}
          animate={{ x: '0%' }}
          // This little damping carries the block a quarter of the way past the target,
          // which is where the peak mark is.
          transition={{
            type: 'spring',
            stiffness: 60,
            damping: 6.2,
            delay: duration.slow,
          }}
        />
        <span className="overshoot__target" />
      </div>
      <p className="overshoot__label overshoot__label--target">Final position</p>
      <p className="overshoot__label overshoot__label--peak">Goes past</p>
    </div>
  );
}
