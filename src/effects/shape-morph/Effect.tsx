import { motion } from 'motion/react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { easing } from '../../tokens/generated/tokens';
import './Effect.css';

type Point = [x: number, y: number];

// A multiple of 10, so every tip and notch of the star lands exactly on a point.
const POINTS = 120;

/** Every shape has the same points in the same order, so one path can become another. */
function toPath(pointAt: (angle: number, index: number) => Point) {
  const points = Array.from({ length: POINTS }, (_, index) =>
    pointAt((index / POINTS) * Math.PI * 2, index)
      .map((value) => value.toFixed(2))
      .join(' '),
  );
  return `M${points.join('L')}Z`;
}

/** Angle 0 points up and angles run clockwise. */
const polar = (angle: number, radius: number): Point => [
  Math.sin(angle) * radius,
  -Math.cos(angle) * radius,
];

const starCorner = (index: number) =>
  polar((index / 10) * Math.PI * 2, index % 2 === 0 ? 92 : 42);

const star = toPath((_, index) => {
  const perEdge = POINTS / 10;
  const [x1, y1] = starCorner(Math.floor(index / perEdge));
  const [x2, y2] = starCorner(Math.floor(index / perEdge) + 1);
  const along = (index % perEdge) / perEdge;
  return [x1 + (x2 - x1) * along, y1 + (y2 - y1) * along];
});

const flower = toPath((angle) => polar(angle, 70 + 16 * Math.cos(angle * 6)));

const heart = toPath((angle) => [
  82 * Math.sin(angle) ** 3,
  -5.1 *
    (13 * Math.cos(angle) -
      5 * Math.cos(2 * angle) -
      2 * Math.cos(3 * angle) -
      Math.cos(4 * angle)),
]);

export function ShapeMorph() {
  const reducedMotion = useReducedMotion();

  return (
    <svg className="shape-morph" viewBox="-100 -100 200 200" role="img" aria-label="Heart">
      {reducedMotion ? (
        <path className="shape-morph__shape" d={heart} />
      ) : (
        <motion.path
          className="shape-morph__shape shape-morph__shape--recolor"
          initial={{ d: star }}
          animate={{ d: [star, star, flower, flower, heart] }}
          // The repeated shapes hold still for a moment, so each one can be read.
          transition={{ duration: 3, times: [0, 0.12, 0.45, 0.57, 1], ease: easing['in-out'] }}
        />
      )}
    </svg>
  );
}
