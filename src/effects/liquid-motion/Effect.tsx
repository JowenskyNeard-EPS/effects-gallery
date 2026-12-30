import { motion } from 'motion/react';
import { useId, useState } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

const OPTIONS = ['Day', 'Week', 'Month', 'Year'];

/**
 * The lead blob moves fast and the tail follows slowly. A blur and an alpha cut join
 * them into one shape, which stretches like a drop of liquid while they are apart.
 */
const BLOBS = [
  { name: 'tail', spring: { type: 'spring', stiffness: 120, damping: 18 } },
  { name: 'lead', spring: { type: 'spring', stiffness: 420, damping: 32 } },
] as const;

/** On mount the line moves from the first option to the selected one. */
const START = 0;
const FIRST_SELECTED = 2;

export function LiquidMotion() {
  const reducedMotion = useReducedMotion();
  const [selected, setSelected] = useState(FIRST_SELECTED);
  // React's ids can hold characters that a CSS url() does not accept.
  const filterId = `goo${useId().replace(/[^\w-]/g, '')}`;

  return (
    <div className="liquid-motion">
      <div className="liquid-motion__options" role="group" aria-label="Time range">
        {OPTIONS.map((option, index) => (
          <button
            key={option}
            type="button"
            className="liquid-motion__option"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            {option}
          </button>
        ))}
      </div>
      <svg className="liquid-motion__defs" aria-hidden="true" focusable="false">
        <filter id={filterId} x="-10%" y="-50%" width="120%" height="200%">
          <feGaussianBlur stdDeviation="5" />
          {/* Multiplies alpha by 24, then subtracts 10: soft edges become one sharp edge. */}
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
        </filter>
      </svg>
      <div className="liquid-motion__goo" style={{ filter: `url(#${filterId})` }} aria-hidden="true">
        {BLOBS.map(({ name, spring }) => (
          <motion.span
            key={name}
            className={`liquid-motion__blob liquid-motion__blob--${name}`}
            // A percentage of the blob's own width, which is one option wide.
            initial={reducedMotion ? false : { x: `${START * 100}%` }}
            animate={{ x: `${selected * 100}%` }}
            transition={reducedMotion ? { duration: 0 } : spring}
          />
        ))}
      </div>
    </div>
  );
}
