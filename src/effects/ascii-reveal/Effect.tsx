import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  type AnimationPlaybackControls,
} from 'motion/react';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

const COLUMNS = 110;
const ROWS = 30;
const INK = '.:-=+*#%@';

/** Soft hills of light and dark, drawn with characters from thin to heavy. */
const TEXTURE = Array.from({ length: ROWS }, (_, row) =>
  Array.from({ length: COLUMNS }, (_, column) => {
    const wave =
      Math.sin(column / 5 + Math.sin(row / 4) * 2) + Math.cos(row / 2.5 - column / 11);
    return INK[Math.round(((wave + 2) / 4) * (INK.length - 1))];
  }).join(''),
).join('\n');

/** Where the spot rests, in percent of the area. */
const REST = { x: 78, y: 30 };
const KEY_STEP = 8;
const KEY_MOVES: Record<string, [x: number, y: number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

const clamp = (value: number) => Math.min(100, Math.max(0, value));

export function AsciiReveal() {
  const reducedMotion = useReducedMotion();
  const demo = useRef<AnimationPlaybackControls[]>([]);
  const targetX = useMotionValue(REST.x);
  const targetY = useMotionValue(REST.y);
  const springX = useSpring(targetX, { stiffness: 220, damping: 28 });
  const springY = useSpring(targetY, { stiffness: 220, damping: 28 });
  const x = reducedMotion ? targetX : springX;
  const y = reducedMotion ? targetY : springY;
  // Only the solid part of the mask shows. Its color does not matter.
  const spot = useMotionTemplate`radial-gradient(circle 7rem at ${x}% ${y}%, var(--color-text) 45%, transparent)`;

  useEffect(() => {
    if (reducedMotion) return;
    const timing = { duration: 3, ease: 'easeInOut' } as const;
    demo.current = [
      animate(targetX, [REST.x, 85, 50, 14, 22, REST.x], timing),
      animate(targetY, [REST.y, 75, 88, 65, 18, REST.y], timing),
    ];
    return () => demo.current.forEach((controls) => controls.stop());
  }, [reducedMotion, targetX, targetY]);

  function moveTo(nextX: number, nextY: number) {
    demo.current.forEach((controls) => controls.stop());
    targetX.set(clamp(nextX));
    targetY.set(clamp(nextY));
  }

  function followPointer(event: PointerEvent) {
    if (reducedMotion) return;
    const area = event.currentTarget.getBoundingClientRect();
    moveTo(
      ((event.clientX - area.left) / area.width) * 100,
      ((event.clientY - area.top) / area.height) * 100,
    );
  }

  function followKeys(event: KeyboardEvent) {
    const move = KEY_MOVES[event.key];
    if (!move) return;
    // Otherwise the arrow keys would also scroll the page.
    event.preventDefault();
    moveTo(targetX.get() + move[0], targetY.get() + move[1]);
  }

  return (
    <div className="ascii-reveal" onPointerMove={followPointer}>
      <pre className="ascii-reveal__text ascii-reveal__text--soft" aria-hidden="true">
        {TEXTURE}
      </pre>
      <motion.pre
        className="ascii-reveal__text ascii-reveal__text--sharp"
        aria-hidden="true"
        style={{ maskImage: spot }}
      >
        {TEXTURE}
      </motion.pre>
      {/* The application role makes screen readers pass the arrow keys on to the page. */}
      <div
        className="ascii-reveal__keys"
        role="application"
        aria-label="Background focus spot. Move it with the arrow keys."
        tabIndex={0}
        onKeyDown={followKeys}
      />
      <div className="ascii-reveal__content">
        <p className="ascii-reveal__title">Look closer</p>
        <p className="ascii-reveal__lead">The details are in the background.</p>
      </div>
    </div>
  );
}
