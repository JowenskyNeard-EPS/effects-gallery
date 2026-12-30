import { motion } from 'motion/react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

export function KineticTypography() {
  const reducedMotion = useReducedMotion();
  // With initial set to false, Motion draws the last frame at once.
  const from = <T,>(start: T) => (reducedMotion ? false : start);

  return (
    <p className="kinetic">
      <span className="visually-hidden">Words that grow, move and turn get noticed.</span>
      <span className="kinetic__poster" aria-hidden="true">
        <motion.span
          className="kinetic__small"
          initial={from({ opacity: 0 })}
          animate={{ opacity: 1 }}
          transition={{ duration: duration.slow }}
        >
          Words that
        </motion.span>
        <motion.span
          className="kinetic__word kinetic__word--grow"
          initial={from({ opacity: 0, scale: 0.2 })}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            delay: 0.4,
            duration: duration.slower,
            ease: easing.overshoot,
            opacity: { delay: 0.4, duration: duration.fast },
          }}
        >
          grow
        </motion.span>
        <motion.span
          className="kinetic__word"
          initial={from({ opacity: 0, x: '-120%', skewX: -24 })}
          animate={{ opacity: 1, x: 0, skewX: 0 }}
          transition={{ delay: 1.2, type: 'spring', stiffness: 160, damping: 14 }}
        >
          move
        </motion.span>
        <motion.span
          className="kinetic__word kinetic__word--turn"
          initial={from({ opacity: 0, rotate: -200, scale: 0.6 })}
          // It stays tilted, so the word still stands out when everything is still.
          animate={{ opacity: 1, rotate: -6, scale: 1 }}
          transition={{ delay: 1.9, type: 'spring', stiffness: 110, damping: 12 }}
        >
          turn
        </motion.span>
        <motion.span
          className="kinetic__small"
          initial={from({ opacity: 0 })}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.6, duration: duration.slow }}
        >
          get noticed.
        </motion.span>
      </span>
    </p>
  );
}
