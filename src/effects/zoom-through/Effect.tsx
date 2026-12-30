import { motion } from 'motion/react';
import { useState } from 'react';
import { MainButton } from '../../lib/MainButton';
import { SceneArt } from '../../lib/SceneArt';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

const SCENES = [
  { name: 'Hills', variant: 'hills' },
  { name: 'Sunset', variant: 'sun' },
  { name: 'Grid', variant: 'grid' },
] as const;

/** The next scene starts as a small window. The old scene grows by the same factor. */
const WINDOW_SCALE = 0.25;

const STATES = {
  ahead: { scale: WINDOW_SCALE, opacity: 0 },
  here: { scale: 1, opacity: 1 },
  behind: { scale: 1 / WINDOW_SCALE, opacity: 0 },
};

const sceneAt = (step: number) => SCENES[step % SCENES.length]!;

export function ZoomThrough() {
  const reducedMotion = useReducedMotion();
  // Starting on the second scene lets the first change play on mount without a timer.
  const [step, setStep] = useState(1);
  // Two older scenes stay below, so a quick second click does not cut the first change.
  const visibleSteps = reducedMotion ? [step] : [step - 2, step - 1, step];

  return (
    <div className="zoom-through">
      <div className="zoom-through__frame" aria-hidden="true">
        {visibleSteps
          .filter((n) => n >= 0)
          .map((n) => {
            const isHere = n === step;
            // Only the change on mount waits, so the page has a moment to settle first.
            const delay = step === 1 ? duration.slow : 0;
            return (
              <motion.div
                key={n}
                className="zoom-through__scene"
                initial={reducedMotion ? false : n === 0 ? STATES.here : STATES.ahead}
                animate={isHere ? STATES.here : STATES.behind}
                transition={{
                  duration: duration.long,
                  delay,
                  ease: easing['in-out'],
                  // The window shows quickly, so people see the next scene before they
                  // enter it. The old scene fades late, because the window covers it.
                  opacity: isHere
                    ? { duration: duration.slow, delay, ease: easing.out }
                    : { duration: duration.long, delay, ease: easing.in },
                }}
              >
                <SceneArt variant={sceneAt(n).variant} />
                <span className="zoom-through__name">{sceneAt(n).name}</span>
              </motion.div>
            );
          })}
      </div>
      <p className="visually-hidden" aria-live="polite">
        Scene: {sceneAt(step).name}
      </p>
      <MainButton onClick={() => setStep((n) => n + 1)}>Next scene</MainButton>
    </div>
  );
}
