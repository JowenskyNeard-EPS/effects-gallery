import { motion } from 'motion/react';
import { useState } from 'react';
import { MainButton } from '../../lib/MainButton';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

/** One pixel, in rem. */
const PIXEL = 0.375;
const SWIM_SECONDS = 2.6;
const STAGGER = 0.2;

/**
 * Each letter is one pixel: b for body, f for fins or shell, e for the eye, and a dot
 * for nothing. Animals face left, toward their first column.
 */
const ANIMALS = [
  {
    name: 'fish',
    colors: { b: 'shape-6', f: 'shape-3' },
    turns: true,
    pixels: [
      '....bbb.....',
      '..bbbbbbb..f',
      '.bebbbbbbbff',
      'bbbbbbbbbbf.',
      '.bbbbbbbbbff',
      '..bbbbbbb..f',
      '....bbb.....',
    ],
  },
  {
    name: 'jellyfish',
    colors: { b: 'shape-4', f: 'shape-2' },
    turns: false,
    pixels: [
      '..bbbbb..',
      '.bbbbbbb.',
      'bbebbbebb',
      'bbbbbbbbb',
      '.f.f.f.f.',
      '.f.f.f.f.',
      'f..f.f..f',
      '.f.f.f.f.',
      'f...f...f',
    ],
  },
  {
    name: 'turtle',
    colors: { b: 'shape-5', f: 'shape-1' },
    turns: true,
    pixels: [
      '....ffff.....',
      '..ffffffff...',
      'bbffffffffff.',
      'ebbbbbbbbbbbb',
      'bb.bb....bb..',
    ],
  },
] as const;

/**
 * Where each animal is, in rem from the top left of the 24 by 14 sea. At full width every
 * spot keeps the whole animal inside the sea. Some spots are partly behind the page.
 */
const ENTRANCES = [
  { x: -5, y: 1.5 },
  { x: 19, y: 15 },
  { x: 25, y: 10.5 },
];
const SPOTS = [
  [
    { x: 2, y: 1.5 },
    { x: 19, y: 6 },
    { x: 8, y: 11 },
  ],
  [
    { x: 15, y: 10.5 },
    { x: 3, y: 5.5 },
    { x: 14, y: 1.5 },
  ],
  [
    { x: 19, y: 11 },
    { x: 12, y: 0.5 },
    { x: 2, y: 10 },
  ],
];

type Animal = (typeof ANIMALS)[number];

/** Joins each run of same-colored pixels in a row into one rectangle. */
function Pixels({ animal, facingRight }: { animal: Animal; facingRight: boolean }) {
  const width = animal.pixels[0]!.length;
  const rects = animal.pixels.flatMap((row, y) =>
    [...row.matchAll(/b+|f+|e+/g)].map((run) => ({ x: run.index, y, width: run[0].length, kind: run[0][0]! })),
  );
  return (
    <svg
      className={facingRight ? 'pixel-animals__art pixel-animals__art--right' : 'pixel-animals__art'}
      viewBox={`0 0 ${width} ${animal.pixels.length}`}
      style={{ width: `${width * PIXEL}rem` }}
      shapeRendering="crispEdges"
    >
      {rects.map(({ x, y, width: runWidth, kind }) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={runWidth}
          height={1}
          style={{ fill: kind === 'e' ? 'var(--color-text)' : `var(--color-${animal.colors[kind as 'b' | 'f']})` }}
        />
      ))}
    </svg>
  );
}

const spotsAt = (round: number) => SPOTS[round % SPOTS.length]!;
const rem = (value: number) => `${value}rem`;

export function SwimmingPixelAnimals() {
  const reducedMotion = useReducedMotion();
  const [round, setRound] = useState(0);
  const from = round === 0 ? ENTRANCES : spotsAt(round - 1);
  const to = spotsAt(round);
  // Only the swim on mount waits, so the page has a moment to settle first.
  const firstDelay = round === 0 ? duration.slow : 0;

  return (
    <div className="pixel-animals">
      <div className="pixel-animals__sea">
        <div
          className="pixel-animals__school"
          role="img"
          aria-label="A pixel fish, jellyfish and turtle swim behind the page"
        >
          {ANIMALS.map((animal, i) => {
            const delay = firstDelay + i * STAGGER;
            const swimsRight = to[i]!.x > from[i]!.x;
            return (
              <motion.div
                key={animal.name}
                className="pixel-animals__animal"
                initial={reducedMotion ? false : { x: rem(from[i]!.x), y: rem(from[i]!.y) }}
                animate={{ x: rem(to[i]!.x), y: rem(to[i]!.y) }}
                transition={
                  reducedMotion ? { duration: 0 } : { duration: SWIM_SECONDS, delay, ease: easing['in-out'] }
                }
              >
                {/* A new key on each swim starts the stroke again: a bob, or a pulse for the jellyfish. */}
                <motion.div
                  key={round}
                  animate={
                    reducedMotion
                      ? undefined
                      : animal.turns
                        ? { y: ['0rem', '-0.375rem', '0rem', '-0.375rem', '0rem'] }
                        : { scaleY: [1, 0.8, 1, 0.8, 1] }
                  }
                  transition={{ duration: SWIM_SECONDS, delay, ease: 'easeInOut' }}
                >
                  <Pixels animal={animal} facingRight={animal.turns && swimsRight} />
                </motion.div>
              </motion.div>
            );
          })}
        </div>
        <div className="pixel-animals__page">
          <p className="pixel-animals__title">Nothing saved yet</p>
          <p className="pixel-animals__text">Things you save will show up here.</p>
        </div>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {round > 0 && `The animals moved to new spots, round ${round}.`}
      </p>
      <MainButton onClick={() => setRound((n) => n + 1)}>Swim somewhere else</MainButton>
    </div>
  );
}
