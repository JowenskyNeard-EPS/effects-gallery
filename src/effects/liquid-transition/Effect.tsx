import { motion } from 'motion/react';
import { useState } from 'react';
import { MainButton } from '../../lib/MainButton';
import { SceneArt } from '../../lib/SceneArt';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

const SCENES = [
  { name: 'Sunset', variant: 'sun' },
  { name: 'Grid', variant: 'grid' },
  { name: 'Hills', variant: 'hills' },
] as const;

const WAVES = 3;
/** Control point offset. The curve itself bends about 0.29 of this, or 5.2 units. */
const AMPLITUDE = 18;
const fix = (value: number) => Number(value.toFixed(2));

/**
 * A wavy edge at height `level`, drawn as cubic curves in a 100 by 100 box. `phase`
 * from -1 to 1 tips the waves up or down. It runs left to right, or back with `reverse`.
 */
function edge(level: number, phase: number, reverse = false) {
  const step = 100 / WAVES;
  return Array.from({ length: WAVES }, (_, i) => {
    const sign = reverse ? -1 : 1;
    const start = reverse ? 100 - i * step : i * step;
    const lift = AMPLITUDE * phase * (i % 2 === 0 ? 1 : -1);
    const x1 = start + (sign * step) / 3;
    const x2 = start + (sign * 2 * step) / 3;
    const x3 = start + sign * step;
    return `C${fix(x1)} ${fix(level - lift)} ${fix(x2)} ${fix(level + lift)} ${fix(x3)} ${fix(level)}`;
  }).join('');
}

/** Liquid between two wavy edges. Every band has the same commands, so Motion can morph them. */
const band = (top: number, bottom: number, phase: number) =>
  `M0 ${bottom}${edge(bottom, -phase)}L100 ${top}${edge(top, phase, true)}Z`;

/**
 * The liquid rises from below, covers the frame, then leaves through the top. Edges sit
 * at least 12 units past the frame, more than the waves bend, so no gap shows while it covers.
 */
const RISE = [band(112, 114, 1), band(-12, 114, -1), band(-12, 114, 1), band(-14, -12, -1)];

const SWEEP = duration.long;
/**
 * Between 40% and 60% a layer covers the whole frame. With the lag, both layers cover it
 * from about 0.71 to 0.89 seconds, so the change at 0.8 seconds stays hidden.
 */
const TIMES = [0, 0.4, 0.6, 1];
const LAYERS = ['back', 'front'] as const;
const LAYER_LAG = 0.12;

const sceneAt = (step: number) => SCENES[step % SCENES.length]!;

export function LiquidTransition() {
  const reducedMotion = useReducedMotion();
  // Starting on the second scene lets the first change play on mount without a timer.
  const [step, setStep] = useState(1);
  // Two older steps stay below, so a quick second click does not cut the first change.
  const visibleSteps = reducedMotion ? [step] : [step - 2, step - 1, step];

  return (
    <div className="liquid-transition">
      <div className="liquid-transition__frame" aria-hidden="true">
        {visibleSteps
          .filter((n) => n >= 0)
          .map((n) => {
            const moves = !reducedMotion && n > 0;
            const delay = n === 1 ? duration.slow : 0;
            return (
              <div key={n} className="liquid-transition__step">
                <motion.div
                  className="liquid-transition__scene"
                  initial={moves ? { opacity: 0 } : false}
                  animate={{ opacity: 1 }}
                  // The scene changes at the halfway point, while the liquid covers it.
                  transition={{ duration: 0, delay: delay + SWEEP / 2 }}
                >
                  <SceneArt variant={sceneAt(n).variant} />
                  <span className="liquid-transition__name">{sceneAt(n).name}</span>
                </motion.div>
                {moves && (
                  <svg
                    className="liquid-transition__liquid"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >
                    {LAYERS.map((layer, i) => (
                      <motion.path
                        key={layer}
                        className={`liquid-transition__layer liquid-transition__layer--${layer}`}
                        initial={{ d: RISE[0] }}
                        animate={{ d: RISE }}
                        transition={{
                          duration: SWEEP - LAYER_LAG,
                          // The back layer leads on the way in, so two colors show on the crest.
                          delay: delay + i * LAYER_LAG,
                          times: TIMES,
                          ease: easing['in-out'],
                        }}
                      />
                    ))}
                  </svg>
                )}
              </div>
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
