import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { SceneArt } from '../../lib/SceneArt';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

const ICONS = {
  Play: 'M8 5.5v13l11-6.5z',
  Pause: 'M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z',
};

export function IconSwap() {
  const reducedMotion = useReducedMotion();
  const [playing, setPlaying] = useState(reducedMotion);
  const demoTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const action = playing ? 'Pause' : 'Play';

  useEffect(() => {
    if (reducedMotion) return;
    demoTimer.current = setTimeout(() => setPlaying(true), 600);
    return () => clearTimeout(demoTimer.current);
  }, [reducedMotion]);

  function toggle() {
    // The demo must not undo what the user just chose.
    clearTimeout(demoTimer.current);
    setPlaying(!playing);
  }

  return (
    <div className="icon-swap">
      <span className="icon-swap__cover">
        <SceneArt variant="sun" />
      </span>
      <span className="icon-swap__track">
        <span className="icon-swap__title">Slow morning</span>
        <span className="icon-swap__artist">The Quiet Hours</span>
      </span>
      <button
        className="icon-swap__button"
        type="button"
        aria-label={action}
        onClick={toggle}
      >
        {Object.entries(ICONS).map(([name, path]) => (
          <motion.svg
            key={name}
            className="icon-swap__icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            initial={false}
            animate={
              name === action
                ? { opacity: 1, scale: 1, filter: 'blur(0px)' }
                : { opacity: 0, scale: 0.7, filter: 'blur(8px)' }
            }
            transition={
              reducedMotion ? { duration: 0 } : { duration: duration.slow, ease: easing['in-out'] }
            }
          >
            <path d={path} />
          </motion.svg>
        ))}
      </button>
    </div>
  );
}
