import { motion, type Easing } from 'motion/react';
import { useState } from 'react';
import { MainButton } from '../../lib/MainButton';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration } from '../../tokens/generated/tokens';
import './Effect.css';

/** Rem between an item's place in one tray and its place in the other. */
const DISTANCE = 12;

// An even sideways speed with these two curves for up and down is an exact parabola,
// the path of a thrown ball.
const RISE: Easing = [1 / 3, 2 / 3, 2 / 3, 1];
const FALL: Easing = [1 / 3, 0, 2 / 3, 1 / 3];

// `left` is the center of the item and `height` is the top of its arc, both in rem.
const ITEMS = [
  { name: 'square', left: 1.5, height: 5 },
  { name: 'triangle', left: 4, height: 6.5 },
  { name: 'circle', left: 6.5, height: 8 },
];

export function ArcPaths() {
  const reducedMotion = useReducedMotion();
  const [isDone, setIsDone] = useState(true);
  // The way back is lower, so the two directions are easy to tell apart.
  const arcScale = isDone ? 1 : 0.7;

  return (
    <div className="arc-paths">
      <div className="arc-paths__scene" aria-hidden="true">
        <svg className="arc-paths__guides" viewBox="0 0 20 10">
          {ITEMS.map(({ name, left, height }) => (
            // The control point of a curve is twice as high as the curve itself.
            <path
              key={name}
              d={`M${left} 10q${DISTANCE / 2} ${-2 * height * arcScale} ${DISTANCE} 0`}
            />
          ))}
        </svg>
        <span className="arc-paths__tray">To do</span>
        <span className="arc-paths__tray arc-paths__tray--done">Done</span>
        {ITEMS.map(({ name, left, height }, index) => {
          const flight = {
            duration: duration.slower,
            // The item nearest the other tray leaves first.
            delay: (isDone ? ITEMS.length - 1 - index : index) * 0.18,
          };
          return (
            <motion.span
              key={name}
              className={`arc-paths__item arc-paths__item--${name}`}
              style={{ left: `${left}rem` }}
              initial={reducedMotion ? false : { x: '0rem', y: '0rem', rotate: 0 }}
              animate={{
                x: `${isDone ? DISTANCE : 0}rem`,
                // null starts from the current place, so a click in mid-flight does not jump.
                y: [null, `${-height * arcScale}rem`, '0rem'],
                rotate: isDone ? 360 : 0,
              }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { ...flight, ease: 'linear', y: { ...flight, ease: [RISE, FALL] } }
              }
            />
          );
        })}
      </div>
      <MainButton onClick={() => setIsDone(!isDone)}>
        {isDone ? 'Move back to To do' : 'Move to Done'}
      </MainButton>
      <span className="visually-hidden" role="status">
        {isDone ? '3 items in Done' : '3 items in To do'}
      </span>
    </div>
  );
}
