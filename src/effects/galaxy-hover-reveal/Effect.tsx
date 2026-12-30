import { animate, motion, useMotionTemplate, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useId, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import statue from '../../media/statue.webp';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

/** The statue's head, as fractions of the photo. The galaxy only shows inside it. */
const HEAD = { x: 0.24, y: 0.24 };
/** The demo lens starts on the statue's knee, then moves up to the head. */
const DEMO_START = { x: 0.62, y: 0.62 };
const KEY_STEP = 0.05;
const KEY_MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
const STAR_COLORS = ['sheen', 'shape-1', 'shape-2', 'shape-4'] as const;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** A small seeded random, so the galaxy looks the same on every visit. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Two spiral arms of stars around a bright core, centered on the head. */
function drawGalaxy(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const style = getComputedStyle(canvas);
  const token = (name: string) => style.getPropertyValue(`--color-${name}`).trim();
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const centerX = HEAD.x * width;
  const centerY = HEAD.y * height;
  const size = width * 0.24;
  const rand = random(7);
  const core = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, size * 0.45);
  core.addColorStop(0, token('sheen'));
  core.addColorStop(1, 'transparent');
  context.fillStyle = core;
  context.fillRect(0, 0, width, height);

  for (let i = 0; i < 700; i++) {
    const arm = i % 2;
    const along = rand();
    const angle = arm * Math.PI + along * Math.PI * 3;
    const spread = (rand() - 0.5) * 0.35 * (1 - along * 0.5);
    const distance = (0.08 + along * 0.92) * size;
    // The disk is tilted, so it looks wider than it is tall.
    const x = centerX + Math.cos(angle + spread) * distance;
    const y = centerY + Math.sin(angle + spread) * distance * 0.6;
    context.fillStyle = token(STAR_COLORS[Math.floor(rand() * STAR_COLORS.length)]!);
    context.globalAlpha = 0.5 + rand() * 0.5;
    context.beginPath();
    context.arc(x, y, 0.4 + rand() * 1.2, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

export function GalaxyHoverReveal() {
  const reducedMotion = useReducedMotion();
  const start = reducedMotion ? HEAD : DEMO_START;
  const lensX = useMotionValue(start.x);
  const lensY = useMotionValue(start.y);
  const left = useTransform(lensX, (x) => `${x * 100}%`);
  const top = useTransform(lensY, (y) => `${y * 100}%`);
  const clip = useMotionTemplate`circle(var(--lens-radius) at ${left} ${top})`;
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintId = useId();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => drawGalaxy(canvas);
    const resize = new ResizeObserver(draw);
    resize.observe(canvas);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      resize.disconnect();
      theme.disconnect();
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const options = { duration: duration.long, delay: duration.slow, ease: easing['in-out'] };
    const moves = [animate(lensX, HEAD.x, options), animate(lensY, HEAD.y, options)];
    return () => moves.forEach((move) => move.stop());
  }, [reducedMotion, lensX, lensY]);

  const moveTo = (x: number, y: number) => {
    lensX.stop();
    lensY.stop();
    lensX.set(clamp(x));
    lensY.set(clamp(y));
  };

  const onPointer = (event: PointerEvent) => {
    const box = frameRef.current?.getBoundingClientRect();
    if (!box || reducedMotion) return;
    moveTo((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const move = KEY_MOVES[event.key];
    if (!move || reducedMotion) return;
    // The arrows would also scroll the page.
    event.preventDefault();
    moveTo(lensX.get() + move[0] * KEY_STEP, lensY.get() + move[1] * KEY_STEP);
  };

  return (
    <div className="galaxy-reveal">
      <div
        ref={frameRef}
        className="galaxy-reveal__frame"
        role="img"
        aria-label="A stone statue of a crouching figure. Inside the lens, the head holds a spiral galaxy."
        aria-describedby={reducedMotion ? undefined : hintId}
        tabIndex={reducedMotion ? undefined : 0}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onKeyDown={onKeyDown}
      >
        <img className="galaxy-reveal__photo" src={statue} alt="" draggable={false} />
        <motion.div className="galaxy-reveal__lens-view" style={{ clipPath: clip }} aria-hidden="true">
          <div className="galaxy-reveal__head">
            <img className="galaxy-reveal__photo galaxy-reveal__photo--night" src={statue} alt="" draggable={false} />
            <canvas ref={canvasRef} className="galaxy-reveal__galaxy" />
          </div>
        </motion.div>
        <motion.span className="galaxy-reveal__ring" style={{ left, top }} aria-hidden="true" />
      </div>
      {!reducedMotion && (
        <p id={hintId} className="galaxy-reveal__hint">
          Point at the statue, or select it and use the arrow keys.
        </p>
      )}
    </div>
  );
}
