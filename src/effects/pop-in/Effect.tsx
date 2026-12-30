import { motion } from 'motion/react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

const APPS = [
  { name: 'Photos', shape: 'circle' },
  { name: 'Maps', shape: 'drop' },
  { name: 'Music', shape: 'diamond' },
  { name: 'Notes', shape: 'square' },
] as const;

export function PopIn() {
  const reducedMotion = useReducedMotion();

  return (
    <ul className="pop-in">
      {APPS.map(({ name, shape }, i) => (
        <motion.li
          key={name}
          className="pop-in__app"
          initial={reducedMotion ? false : { opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: duration.slow,
            delay: duration.base + i * duration.base,
            ease: easing.out,
            opacity: { duration: 0.05, delay: duration.base + i * duration.base },
          }}
        >
          <span className="pop-in__icon" aria-hidden="true">
            <span className={`pop-in__shape pop-in__shape--${shape}`} />
          </span>
          {name}
        </motion.li>
      ))}
    </ul>
  );
}
