import { motion } from 'motion/react';
import { useState } from 'react';
import { SceneArt } from '../../lib/SceneArt';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

const SCENES = [
  { name: 'Grid', variant: 'grid' },
  { name: 'Sunset', variant: 'sun' },
  { name: 'Hills', variant: 'hills' },
] as const;

const SHAPES = ['back', 'middle', 'front'] as const;

/** Positions are percentages of a shape's own width, which is 220% of the frame. */
const X = { before: '-100%', covering: '-27.3%', after: '46%' };

const MOVE = duration.slow;
const STAGGER = 0.1;
const SWEEP = 1.4;

/** The front shape arrives last and leaves first, so the colors show on both edges. */
function sweepTimes(index: number) {
  const enter = index * STAGGER;
  const leave = SWEEP - MOVE - index * STAGGER;
  return [0, enter, enter + MOVE, leave, leave + MOVE, SWEEP].map((time) => time / SWEEP);
}

const sceneAt = (step: number) => SCENES[step % SCENES.length]!;

export function ShapeTransition() {
  const reducedMotion = useReducedMotion();
  // Starting on the second scene lets the first change play on mount without a timer.
  const [step, setStep] = useState(1);
  // Two older steps stay below, so a quick second click does not cut the first sweep.
  const visibleSteps = reducedMotion ? [step] : [step - 2, step - 1, step];

  return (
    <div className="shape-transition">
      <div className="shape-transition__frame" aria-hidden="true">
        {visibleSteps
          .filter((n) => n >= 0)
          .map((n) => {
            const moves = !reducedMotion && n > 0;
            const delay = n === 1 ? duration.slow : 0;
            return (
              <div key={n} className="shape-transition__step">
                <motion.div
                  className="shape-transition__scene"
                  initial={moves ? { opacity: 0 } : false}
                  animate={{ opacity: 1 }}
                  // The scene changes at the halfway point, while the shapes cover it.
                  transition={{ duration: 0, delay: delay + SWEEP / 2 }}
                >
                  <SceneArt variant={sceneAt(n).variant} />
                  <span className="shape-transition__name">{sceneAt(n).name}</span>
                </motion.div>
                {moves &&
                  SHAPES.map((shape, i) => (
                    <motion.div
                      key={shape}
                      className={`shape-transition__shape shape-transition__shape--${shape}`}
                      initial={{ x: X.before }}
                      animate={{
                        x: [X.before, X.before, X.covering, X.covering, X.after, X.after],
                      }}
                      transition={{
                        duration: SWEEP,
                        delay,
                        times: sweepTimes(i),
                        ease: easing['in-out'],
                      }}
                    />
                  ))}
              </div>
            );
          })}
      </div>
      <p className="visually-hidden" aria-live="polite">
        Scene: {sceneAt(step).name}
      </p>
      <button
        type="button"
        className="shape-transition__button"
        onClick={() => setStep((n) => n + 1)}
      >
        Next scene
      </button>
    </div>
  );
}
