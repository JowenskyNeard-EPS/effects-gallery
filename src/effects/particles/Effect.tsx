import { motion } from 'motion/react';
import { useState } from 'react';
import { MainButton } from '../../lib/MainButton';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

type Point = [x: number, y: number];

/** A multiple of 10, so every tip and notch of the star gets a dot. */
const COUNT = 80;
/** Half the box, in rem. Points stay inside it so nothing spills over the page. */
const REACH = 7;

/** A fixed seed gives the same scatter on every run, so Replay looks the same. */
function seededRandom(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}
const random = seededRandom(7);
const SCATTER: Point[] = Array.from({ length: COUNT }, () => [
  (random() * 2 - 1) * REACH,
  (random() * 2 - 1) * REACH,
]);
const DELAYS = Array.from({ length: COUNT }, () => random() * 0.5);

/** Angle 0 points up and angles run clockwise. Results are in rem. */
const polar = (angle: number, radius: number): Point => [
  Math.sin(angle) * radius,
  -Math.cos(angle) * radius,
];

/** Spreads the particles along an outline that `pointAt` draws as t goes from 0 to 1. */
const outline = (pointAt: (t: number) => Point) =>
  Array.from({ length: COUNT }, (_, i) => pointAt(i / COUNT));

/** Walks the straight edges between corners at an even speed. */
function polygon(corners: Point[]) {
  return outline((t) => {
    const position = t * corners.length;
    const [x1, y1] = corners[Math.floor(position)]!;
    const [x2, y2] = corners[(Math.floor(position) + 1) % corners.length]!;
    const along = position % 1;
    return [x1 + (x2 - x1) * along, y1 + (y2 - y1) * along];
  });
}

const SHAPES = [
  {
    name: 'Star',
    points: polygon(
      Array.from({ length: 10 }, (_, i) => polar((i / 10) * Math.PI * 2, i % 2 === 0 ? 6.5 : 2.8)),
    ),
  },
  {
    name: 'Heart',
    points: outline((t) => {
      const angle = t * Math.PI * 2;
      return [
        6 * Math.sin(angle) ** 3,
        -0.37 *
          (13 * Math.cos(angle) -
            5 * Math.cos(2 * angle) -
            2 * Math.cos(3 * angle) -
            Math.cos(4 * angle)) -
          0.95,
      ];
    }),
  },
  { name: 'Circle', points: outline((t) => polar(t * Math.PI * 2, 5.5)) },
];

const rem = (value: number) => `${value.toFixed(3)}rem`;
const shapeAt = (step: number) => SHAPES[step % SHAPES.length]!;

export function Particles() {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const shape = shapeAt(step);

  return (
    <div className="particles">
      <div className="particles__box" role="img" aria-label={`Dots that make a ${shape.name.toLowerCase()}`}>
        {shape.points.map(([x, y], i) => {
          // On mount the dots gather from a scatter. Later they move from shape to shape.
          const [startX, startY] = SCATTER[i]!;
          return (
            <motion.span
              key={i}
              className="particles__dot"
              style={{ background: `var(--color-shape-${(i % 6) + 1})` }}
              initial={reducedMotion ? false : { x: rem(startX), y: rem(startY), scale: 0 }}
              animate={{ x: rem(x), y: rem(y), scale: 1 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : {
                      duration: duration.long,
                      // Each dot starts at its own time, so the shape builds up like a texture.
                      delay: DELAYS[i]! + (step === 0 ? duration.slow : 0),
                      ease: easing.out,
                    }
              }
            />
          );
        })}
      </div>
      <p className="visually-hidden" aria-live="polite">
        Shape: {shape.name}
      </p>
      <MainButton onClick={() => setStep((n) => n + 1)}>Next shape</MainButton>
    </div>
  );
}
