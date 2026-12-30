import { motion } from 'motion/react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { easing } from '../../tokens/generated/tokens';
import './Effect.css';

interface Line {
  d: string;
  part: 'boat' | 'sail' | 'sun' | 'sea';
  /** Seconds. */
  start: number;
  length: number;
}

const LINES: Line[] = [
  { part: 'boat', start: 0.1, length: 1.2, d: 'M62 126H182C176 146 164 156 148 156H96C80 156 68 146 62 126Z' },
  { part: 'boat', start: 0.9, length: 0.6, d: 'M118 126V24' },
  { part: 'sail', start: 1.3, length: 1, d: 'M126 32C156 52 170 82 172 114H126Z' },
  { part: 'sail', start: 1.6, length: 0.8, d: 'M110 46C98 72 86 94 70 114H110Z' },
  { part: 'sun', start: 2.1, length: 0.7, d: 'M202 32a16 16 0 1 1 0 32a16 16 0 1 1 0 -32' },
  { part: 'sea', start: 2.3, length: 1.1, d: 'M14 166q13 -12 26 0t26 0t26 0t26 0t26 0t26 0t26 0t26 0' },
  { part: 'sea', start: 2.6, length: 0.8, d: 'M54 182q13 -12 26 0t26 0t26 0t26 0t26 0' },
];

export function LineDraw() {
  const reducedMotion = useReducedMotion();

  return (
    <svg
      className="line-draw"
      viewBox="0 0 240 196"
      role="img"
      aria-label="Line drawing of a sailing boat on the sea"
    >
      {LINES.map(({ d, part, start, length }) => (
        <motion.path
          key={d}
          className={`line-draw__line line-draw__line--${part}`}
          d={d}
          // Counts every line as 1 long, so one dash of length 1 covers any of them.
          // Animating Motion's own pathLength leaves a dot at the far end of the line.
          pathLength={1}
          // Hidden until its turn, because round line ends show a dot at length 0.
          initial={reducedMotion ? false : { strokeDashoffset: 1, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{
            strokeDashoffset: { delay: start, duration: length, ease: easing['in-out'] },
            opacity: { delay: start, duration: 0.01 },
          }}
        />
      ))}
    </svg>
  );
}
