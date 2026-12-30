import { motion } from 'motion/react';
import { useState } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

/** When each step starts, in seconds. */
const START = { close: 1.5, square: 2.1, fill: 2.4, check: 2.6 };
/** The corner radius that makes the 72 wide box a circle, and the one for a checkbox. */
const RADIUS = { ring: 36, box: 14 };

export function RingToCheckbox() {
  const reducedMotion = useReducedMotion();
  const [finished, setFinished] = useState(false);
  const done = finished || reducedMotion;
  const box = { x: 14, y: 14, width: 72, height: 72 };

  return (
    <div className="ring-to-checkbox">
      {/* Motion reads "initial" only on mount, so a new key applies a changed setting. */}
      <svg
        key={String(reducedMotion)}
        className="ring-to-checkbox__picture"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <motion.rect
          className="ring-to-checkbox__track"
          {...box}
          rx={RADIUS.ring}
          initial={reducedMotion ? false : { opacity: 1 }}
          animate={{ opacity: 0 }}
          // The closed ring covers the track by now. The square would show it again.
          transition={{ delay: START.square, duration: 0 }}
        />
        <motion.rect
          className="ring-to-checkbox__fill"
          {...box}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: START.fill, duration: duration.base, ease: easing.out }}
          rx={RADIUS.box}
        />
        <motion.rect
          className="ring-to-checkbox__ring"
          {...box}
          initial={reducedMotion ? false : { rotate: 0, pathLength: 0.25, rx: RADIUS.ring }}
          animate={{ rotate: 720, pathLength: 1, rx: RADIUS.box }}
          transition={{
            rotate: { duration: START.square, ease: 'linear' },
            pathLength: { delay: START.close, duration: 0.6, ease: easing['in-out'] },
            rx: { delay: START.square, duration: duration.slow, ease: easing['in-out'] },
          }}
          onAnimationComplete={() => setFinished(true)}
        />
        <motion.path
          className="ring-to-checkbox__check"
          d="M33 51 45 63 68 38"
          initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            pathLength: { delay: START.check, duration: duration.slow, ease: easing.out },
            // A round line cap shows a dot at length 0, so the line stays hidden until it draws.
            opacity: { delay: START.check, duration: 0 },
          }}
        />
      </svg>
      <p className="ring-to-checkbox__status" role="status">
        {/* Both texts have 12 characters in a monospaced font, so the line does not move. */}
        {done ? 'File is sent' : 'Sending file'}
      </p>
    </div>
  );
}
