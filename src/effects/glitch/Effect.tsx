import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

// Every change on screen happens on this one timer. A step of 380 ms gives at most
// 3 changes in any second, which stays inside the limit of 3 flashes per second.
const STEP_MS = 380;

// All sizes are in rem, so slices start on whole pixels and no thin lines show between
// them. The image is as tall as the last edge.
const SLICE_EDGES = [0, 2, 5.5, 7, 10, 12, 15.5, 17.5];
const IMAGE_HEIGHT = 17.5;

interface Step {
  /** How far each slice moves sideways. */
  shifts: number[];
  /** How far the two colored copies split apart. */
  split: number;
}

const CLEAN: Step = { shifts: [], split: 0 };

const STEPS: Step[] = [
  CLEAN,
  { shifts: [0, 1.75, -1, 0, 3, -1.5, 0], split: 0.75 },
  { shifts: [-2.25, 0, 3.5, -1.25, 0, 2, -0.75], split: -1.25 },
  { shifts: [1, -3, 0, 2.25, -4, 0, 1.5], split: 1 },
  CLEAN,
  { shifts: [0, 0, -2.5, 4.5, -1.75, 0, 0], split: -0.75 },
  { shifts: [0, 0.75, 0, -1.25, 0, 0.5, 0], split: 0.5 },
  CLEAN,
];

export function Glitch() {
  const reducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const isLast = stepIndex === STEPS.length - 1;
  const { shifts, split } = (reducedMotion ? undefined : STEPS[stepIndex]) ?? CLEAN;

  useEffect(() => {
    if (reducedMotion || isLast) return;
    const timer = setTimeout(() => setStepIndex(stepIndex + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [reducedMotion, isLast, stepIndex]);

  return (
    <div className="glitch" role="img" aria-label="Evening sun over hills">
      <span className="glitch__shapes" />
      {shifts.map((shift, index) => {
        const top = SLICE_EDGES[index] ?? 0;
        const bottom = IMAGE_HEIGHT - (SLICE_EDGES[index + 1] ?? IMAGE_HEIGHT);
        return (
          <span
            key={index}
            className="glitch__slice"
            style={{ clipPath: `inset(${top}rem 0 ${bottom}rem)`, translate: `${shift}rem` }}
          >
            <span
              className="glitch__shapes glitch__shapes--copy-1"
              style={{ translate: `${split}rem` }}
            />
            <span
              className="glitch__shapes glitch__shapes--copy-2"
              style={{ translate: `${-split}rem` }}
            />
            <span className="glitch__shapes" />
          </span>
        );
      })}
    </div>
  );
}
