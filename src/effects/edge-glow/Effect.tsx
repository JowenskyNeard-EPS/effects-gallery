import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

const LOAD_SECONDS = 3;

const PLANS = [
  { title: 'Morning run', time: '7:30' },
  { title: 'Design review', time: '10:00' },
  { title: 'Lunch with Ana', time: '12:45' },
  { title: 'Train home', time: '17:20' },
];

export function EdgeGlow() {
  const reducedMotion = useReducedMotion();
  const [timerDone, setTimerDone] = useState(false);
  const loaded = reducedMotion || timerDone;

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setTimeout(() => setTimerDone(true), LOAD_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  const fade = { duration: reducedMotion ? 0 : duration.slow };

  return (
    <div className="edge-glow">
      <p className="edge-glow__title">Today</p>
      <p className="edge-glow__status" role="status">
        {loaded ? '4 plans, up to date' : 'Loading your plans'}
      </p>
      <div className="edge-glow__body">
        <motion.div
          className="edge-glow__layer"
          aria-hidden="true"
          initial={false}
          animate={{ opacity: loaded ? 0 : 1 }}
          transition={fade}
        >
          {PLANS.map(({ title }) => (
            <span key={title} className="edge-glow__row edge-glow__row--empty" />
          ))}
        </motion.div>
        <motion.ul
          className="edge-glow__layer"
          inert={!loaded}
          initial={false}
          animate={{ opacity: loaded ? 1 : 0, y: loaded ? 0 : 8 }}
          transition={fade}
        >
          {PLANS.map(({ title, time }) => (
            <li key={title} className="edge-glow__row">
              <span>{title}</span>
              <span className="edge-glow__time">{time}</span>
            </li>
          ))}
        </motion.ul>
      </div>
      {!reducedMotion && (
        <motion.div
          className="edge-glow__light"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: loaded ? 0 : 1 }}
          transition={{ duration: duration.slower, ease: easing['in-out'] }}
        >
          <motion.span
            className="edge-glow__colors"
            animate={{ rotate: 540 }}
            // The colors keep turning until the glow has faded out.
            transition={{ duration: LOAD_SECONDS + duration.slower, ease: 'linear' }}
          />
        </motion.div>
      )}
    </div>
  );
}
