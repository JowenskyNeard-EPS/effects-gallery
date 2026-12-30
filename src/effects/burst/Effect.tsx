import { motion } from 'motion/react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

// The star turns on and off at most 5 times per second. That is fewer than 3 flashes,
// and bursts, which start only when it turns on, stay at least 400 ms apart.
const MIN_GAP_MS = 200;

// Long lines and small dots take turns around the circle.
const PIECES = Array.from({ length: 16 }, (_, index) => ({
  angle: index * 22.5,
  kind: index % 2 === 0 ? 'line' : 'dot',
  color: (index % 6) + 1,
  distance: index % 2 === 0 ? '6.5rem' : '5.25rem',
}));

export function Burst() {
  const reducedMotion = useReducedMotion();
  const [isFavorite, setIsFavorite] = useState(true);
  const [burstCount, setBurstCount] = useState(1);
  const lastToggle = useRef(0);

  useEffect(() => {
    // The burst on mount counts toward the limit too.
    lastToggle.current = performance.now();
  }, []);

  function toggle(event: MouseEvent) {
    if (event.timeStamp - lastToggle.current < MIN_GAP_MS) return;
    lastToggle.current = event.timeStamp;
    setIsFavorite(!isFavorite);
    if (!isFavorite) setBurstCount(burstCount + 1);
  }

  return (
    <div className="burst">
      {(!reducedMotion || isFavorite) && (
        <span key={burstCount} className="burst__rays" aria-hidden="true">
          {PIECES.map(({ angle, kind, color, distance }) => (
            <span key={angle} className="burst__ray" style={{ rotate: `${angle}deg` }}>
              <motion.span
                className={`burst__piece burst__piece--${kind}`}
                style={{ background: `var(--color-shape-${color})` }}
                initial={reducedMotion ? false : { x: '0rem', scale: 1, opacity: 1 }}
                animate={
                  reducedMotion ? { x: '4.5rem' } : { x: distance, scale: 0, opacity: [1, 1, 0] }
                }
                transition={{
                  duration: duration.slower,
                  ease: easing.out,
                  // Pieces stay clear while they fly, then shrink and fade at the end.
                  scale: { duration: duration.slower, ease: easing.in },
                  opacity: { duration: duration.slower, ease: 'linear', times: [0, 0.6, 1] },
                }}
              />
            </span>
          ))}
        </span>
      )}
      <button
        type="button"
        className="burst__button"
        aria-label="Favorite"
        aria-pressed={isFavorite}
        onClick={toggle}
      >
        <motion.svg
          key={burstCount}
          viewBox="0 0 24 24"
          aria-hidden="true"
          initial={reducedMotion ? false : { scale: 0.4 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 12 }}
        >
          <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z" />
        </motion.svg>
      </button>
    </div>
  );
}
