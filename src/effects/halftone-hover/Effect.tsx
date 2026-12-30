import { useEffect, useId, useRef } from 'react';
import { runDotCanvas, type DotScene, type Probe } from '../../lib/dotCanvas';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

/** 32 by 20 matches the 8 by 5 box, so the cells are square. */
const COLS = 32;
const ROWS = 20;
/** The pointer pushes dots within this many cells, up to PUSH cells away. */
const REACH = 5;
const PUSH = 2.2;
/** A loose spring, so each dot overshoots a little on the way back. */
const STIFFNESS = 170;
const DAMPING = 14;
const REST = 0.01;
const STILL_PROBE: Probe = { x: 0.4, y: 0.55 };

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** The picture the dots print: a sun over a dark ground, from 0 (paper) to 1 (ink). */
function toneAt(col: number, row: number) {
  const x = (col + 0.5) / COLS;
  const y = (row + 0.5) / ROWS;
  const sun = 1 - smoothstep(0.17, 0.3, Math.hypot((x - 0.66) * 1.6, y - 0.36));
  const ground = smoothstep(0.62, 0.95, y + 0.05 * Math.sin(x * 9));
  return Math.max(0.06, sun, ground);
}

const RADII = Array.from({ length: COLS * ROWS }, (_, i) =>
  // A dot's area, not its width, shows the tone, as in print.
  Math.sqrt(toneAt(i % COLS, Math.floor(i / COLS))) * 0.5,
);

/** Where the probe pushes dot `index`, in cells from its home. */
function pushFor(index: number, probe: Probe): [number, number] {
  const dx = (index % COLS) + 0.5 - probe.x * COLS;
  const dy = Math.floor(index / COLS) + 0.5 - probe.y * ROWS;
  const distance = Math.hypot(dx, dy);
  if (distance >= REACH || distance === 0) return [0, 0];
  const push = PUSH * (1 - distance / REACH) ** 2;
  return [(dx / distance) * push, (dy / distance) * push];
}

function createScene(): DotScene<'accent'> {
  const count = COLS * ROWS;
  const offsetX = new Float32Array(count);
  const offsetY = new Float32Array(count);
  const speedX = new Float32Array(count);
  const speedY = new Float32Array(count);
  return {
    colors: ['accent'],
    step(seconds, probe) {
      let moving = false;
      for (let i = 0; i < count; i++) {
        const [targetX, targetY] = probe ? pushFor(i, probe) : [0, 0];
        speedX[i]! += (STIFFNESS * (targetX - offsetX[i]!) - DAMPING * speedX[i]!) * seconds;
        speedY[i]! += (STIFFNESS * (targetY - offsetY[i]!) - DAMPING * speedY[i]!) * seconds;
        offsetX[i]! += speedX[i]! * seconds;
        offsetY[i]! += speedY[i]! * seconds;
        const away = Math.abs(targetX - offsetX[i]!) + Math.abs(targetY - offsetY[i]!);
        if (away > REST || Math.abs(speedX[i]!) + Math.abs(speedY[i]!) > REST) moving = true;
      }
      return moving;
    },
    pose(probe) {
      for (let i = 0; i < count; i++) [offsetX[i], offsetY[i]] = pushFor(i, probe);
    },
    draw(context, width, _height, colors) {
      const cell = width / COLS;
      context.fillStyle = colors.accent;
      context.beginPath();
      for (let i = 0; i < count; i++) {
        const x = ((i % COLS) + 0.5 + offsetX[i]!) * cell;
        const y = (Math.floor(i / COLS) + 0.5 + offsetY[i]!) * cell;
        context.moveTo(x, y);
        context.arc(x, y, RADII[i]! * cell, 0, Math.PI * 2);
      }
      context.fill();
    },
  };
}

export function HalftoneHover() {
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintId = useId();

  useEffect(() => {
    if (!canvasRef.current) return;
    return runDotCanvas(canvasRef.current, createScene(), {
      still: reducedMotion,
      stillProbe: STILL_PROBE,
    });
  }, [reducedMotion]);

  return (
    <div className="halftone-hover">
      <canvas
        ref={canvasRef}
        className="halftone-hover__canvas"
        role="img"
        aria-label="A halftone print of a sun over the ground. The dots move away from the pointer and spring back."
        tabIndex={reducedMotion ? undefined : 0}
        aria-describedby={reducedMotion ? undefined : hintId}
      />
      {!reducedMotion && (
        <p id={hintId} className="halftone-hover__hint">Point at the print, or select it and use the arrow keys.</p>
      )}
    </div>
  );
}
