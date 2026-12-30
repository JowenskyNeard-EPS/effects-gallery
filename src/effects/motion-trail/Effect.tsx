import { motion } from 'motion/react';
import { useState } from 'react';
import { MainButton } from '../../lib/MainButton';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

/** Where the dot stops, in rem from the top left of the track. */
const STOPS = [
  { name: 'top left', x: 0, y: 0 },
  { name: 'bottom right', x: 14, y: 7 },
  { name: 'top right', x: 14, y: 0 },
  { name: 'bottom left', x: 0, y: 7 },
];

/** Copies behind the dot. The last one is the nearest and the clearest. */
const COPIES = 7;
const COPY_LAG = 0.045;

const stopAt = (step: number) => STOPS[step % STOPS.length]!;

/** Different easings across and down bend each move into a curve. */
const moveAfter = (delay: number) => ({
  x: { duration: duration.slower, delay, ease: easing.out },
  y: { duration: duration.slower, delay, ease: easing['in-out'] },
});
const rem = (value: number) => `${value}rem`;

export function MotionTrail() {
  const reducedMotion = useReducedMotion();
  // Starting on the second stop lets the first move play on mount without a timer.
  const [step, setStep] = useState(1);
  const from = stopAt(step - 1);
  const to = stopAt(step);
  // Only the move on mount waits, so the page has a moment to settle first.
  const firstDelay = step === 1 ? duration.slow : 0;

  const copies = Array.from({ length: COPIES }, (_, i) => {
    const nearness = (i + 1) / (COPIES + 1);
    // The still frame spreads the copies along the last move, so it still shows the path.
    const still = {
      x: rem(from.x + (to.x - from.x) * nearness),
      y: rem(from.y + (to.y - from.y) * nearness),
    };
    return (
      <motion.span
        key={i}
        className="motion-trail__dot motion-trail__dot--copy"
        style={{ opacity: 0.12 + 0.5 * nearness, scale: 0.45 + 0.45 * nearness }}
        initial={reducedMotion ? false : { x: rem(from.x), y: rem(from.y) }}
        animate={reducedMotion ? still : { x: rem(to.x), y: rem(to.y) }}
        // The farthest copy leaves last, so the copies spread out along the path.
        transition={reducedMotion ? { duration: 0 } : moveAfter(firstDelay + (COPIES - i) * COPY_LAG)}
      />
    );
  });

  return (
    <div className="motion-trail">
      <div className="motion-trail__track" aria-hidden="true">
        {copies}
        <motion.span
          className="motion-trail__dot"
          initial={reducedMotion ? false : { x: rem(from.x), y: rem(from.y) }}
          animate={{ x: rem(to.x), y: rem(to.y) }}
          transition={reducedMotion ? { duration: 0 } : moveAfter(firstDelay)}
        />
      </div>
      <p className="visually-hidden" aria-live="polite">
        The dot is at the {to.name}.
      </p>
      <MainButton onClick={() => setStep((n) => n + 1)}>Move the dot</MainButton>
    </div>
  );
}
