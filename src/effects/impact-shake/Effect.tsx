import { motion } from 'motion/react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

const FALL = 0.4;
const HIT_AT = duration.base + FALL;

/*
 * Flash limit: there is one hit per play and nothing in the scene flashes. The two small
 * dust puffs fade in and out once, which is far below 3 flashes per second. The shake
 * moves the frame by 7px or less in each direction and is over in half a second.
 */
const SHAKE = { x: [0, -5, 4, -3, 1, 0], y: [0, 7, -5, 3, -1, 0] };

export function ImpactShake() {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className="impact"
      role="img"
      aria-label="A heavy block on the ground between a ball and a box"
      animate={reducedMotion ? undefined : SHAKE}
      transition={{ duration: duration.slow, delay: HIT_AT, ease: 'easeOut' }}
    >
      <motion.span
        className="impact__block"
        // Percentages are of the block's own height. This starts it above the frame.
        initial={reducedMotion ? false : { y: '-260%' }}
        animate={{ y: '0%' }}
        transition={{ duration: FALL, delay: duration.base, ease: easing.in }}
      />
      {['ball', 'box'].map((name) => (
        <motion.span
          key={name}
          className={`impact__${name}`}
          animate={reducedMotion ? undefined : { y: [0, -28, 0] }}
          transition={{ duration: duration.slow, delay: HIT_AT, ease: ['easeOut', 'easeIn'] }}
        />
      ))}
      {(['left', 'right'] as const).map((side) => (
        <motion.span
          key={side}
          className={`impact__dust impact__dust--${side}`}
          initial={reducedMotion ? false : { x: 0, opacity: 0, scale: 0.4 }}
          animate={{ x: side === 'left' ? -56 : 56, opacity: [0, 1, 0], scale: 1 }}
          transition={{ duration: duration.slower, delay: HIT_AT, ease: easing.out }}
        />
      ))}
    </motion.div>
  );
}
