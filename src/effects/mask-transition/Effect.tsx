import { motion } from 'motion/react';
import { useState } from 'react';
import { SceneArt } from '../../lib/SceneArt';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

const SCENES = [
  { name: 'Sunset', variant: 'sun' },
  { name: 'Hills', variant: 'hills' },
  { name: 'Grid', variant: 'grid' },
] as const;

/** Every mask is a star. An inner corner at 0.866 of the radius makes a plain hexagon. */
const MASKS = [
  { points: 5, inner: 0.45 },
  { points: 6, inner: 0.866 },
  { points: 12, inner: 0.8 },
] as const;

const FRAME_RATIO = 1.6;
/** Half the frame's diagonal is 94.3% of its height, so this reaches the corners. */
const COVER_RADIUS = 95;
const SMALL_RADIUS = 36;

/** The radius is a percentage of the frame's height. */
function maskPath({ points, inner }: (typeof MASKS)[number], radius: number) {
  const corners = Array.from({ length: points * 2 }, (_, i) => {
    const reach = i % 2 === 0 ? radius : radius * inner;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    // Percentages across are of the width, so dividing by the ratio keeps the shape even.
    const x = 50 + (reach * Math.cos(angle)) / FRAME_RATIO;
    const y = 50 + reach * Math.sin(angle);
    return `${x.toFixed(2)}% ${y.toFixed(2)}%`;
  });
  return `polygon(${corners.join(', ')})`;
}

const pick = <T,>(items: readonly T[], step: number) => items[step % items.length]!;

export function MaskTransition() {
  const reducedMotion = useReducedMotion();
  // Starting on the second scene lets the first change play on mount without a timer.
  const [step, setStep] = useState(1);
  // Two older scenes stay below, so a quick second click does not cut the first change.
  const visibleSteps = reducedMotion ? [step] : [step - 2, step - 1, step];

  return (
    <div className="mask-transition">
      <div className="mask-transition__frame" aria-hidden="true">
        {visibleSteps
          .filter((n) => n >= 0)
          .map((n) => {
            const scene = pick(SCENES, n);
            const mask = pick(MASKS, n - 1 + MASKS.length);
            const small = maskPath(mask, SMALL_RADIUS);
            return (
              <motion.div
                key={n}
                className="mask-transition__scene"
                initial={reducedMotion || n === 0 ? false : { clipPath: maskPath(mask, 0) }}
                animate={{
                  clipPath: [maskPath(mask, 0), small, small, maskPath(mask, COVER_RADIUS / mask.inner)],
                }}
                transition={{
                  duration: duration.long,
                  delay: n === 1 ? duration.slow : 0,
                  // The short hold lets people see the shape before it fills the frame.
                  times: [0, 0.3, 0.45, 1],
                  ease: [easing.out, 'linear', easing['in-out']],
                }}
              >
                <SceneArt variant={scene.variant} />
                <span className="mask-transition__name">{scene.name}</span>
              </motion.div>
            );
          })}
      </div>
      <p className="visually-hidden" aria-live="polite">
        Scene: {pick(SCENES, step).name}
      </p>
      <button
        type="button"
        className="mask-transition__button"
        onClick={() => setStep((n) => n + 1)}
      >
        Next scene
      </button>
    </div>
  );
}
