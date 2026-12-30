import { motion } from 'motion/react';
import type { ComponentProps } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

export function LightSweep({ children, ...buttonProps }: ComponentProps<'button'>) {
  const reducedMotion = useReducedMotion();

  return (
    <button {...buttonProps} type="button" className="light-sweep">
      {children}
      {!reducedMotion && (
        <motion.span
          className="light-sweep__band"
          aria-hidden="true"
          // Percentages are of the band's own width, which is 40% of the button. So
          // -150% starts it fully outside the left edge and 300% ends it past the right.
          initial={{ x: '-150%', skewX: -20 }}
          animate={{ x: '300%', skewX: -20 }}
          transition={{
            duration: duration.slower,
            delay: duration.base,
            ease: easing['in-out'],
          }}
        />
      )}
    </button>
  );
}
