import { useEffect, useId, useRef } from 'react';
import { runDotCanvas, type DotScene, type Probe } from '../../lib/dotCanvas';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

/** 28 by 16 matches the 7 by 4 box, so the cells are square. */
const COLS = 28;
const ROWS = 16;
/** How far the warmth spreads from the pointer, in cells. */
const SPREAD = 3.2;
const WARM_PER_SECOND = 3;
/** A dot loses most of its heat in about two seconds once the pointer leaves. */
const COOL_SECONDS = 0.6;
const COLD = 0.03;
/** Cold to hot, as on a thermal camera. */
const LEVELS = ['shape-1', 'shape-4', 'shape-2', 'shape-6', 'shape-3'] as const;
const COLORS = ['border-strong', ...LEVELS] as const;
/** The still frame shows the warmth around one point. */
const STILL_PROBE: Probe = { x: 0.62, y: 0.45 };

function warmthAt(index: number, probe: Probe) {
  const dx = (index % COLS) + 0.5 - probe.x * COLS;
  const dy = Math.floor(index / COLS) + 0.5 - probe.y * ROWS;
  return Math.exp(-(dx * dx + dy * dy) / (SPREAD * SPREAD));
}

function createScene(): DotScene<(typeof COLORS)[number]> {
  const heat = new Float32Array(COLS * ROWS);
  return {
    colors: COLORS,
    step(seconds, probe) {
      const keep = Math.exp(-seconds / COOL_SECONDS);
      let hottest = 0;
      for (let i = 0; i < heat.length; i++) {
        const warm = probe ? WARM_PER_SECOND * seconds * warmthAt(i, probe) : 0;
        heat[i] = Math.min(1, heat[i]! * keep + warm);
        hottest = Math.max(hottest, heat[i]!);
      }
      return hottest > COLD;
    },
    pose(probe) {
      for (let i = 0; i < heat.length; i++) heat[i] = warmthAt(i, probe);
    },
    draw(context, width, _height, colors) {
      const cell = width / COLS;
      heat.forEach((value, i) => {
        const cold = value < 0.08;
        const level = LEVELS[Math.min(LEVELS.length - 1, Math.floor(value * LEVELS.length))]!;
        context.fillStyle = colors[cold ? 'border-strong' : level];
        context.beginPath();
        context.arc(
          ((i % COLS) + 0.5) * cell,
          (Math.floor(i / COLS) + 0.5) * cell,
          cell * (cold ? 0.14 : 0.2 + 0.24 * value),
          0,
          Math.PI * 2,
        );
        context.fill();
      });
    },
  };
}

export function HeatMap() {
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
    <div className="heat-map">
      <canvas
        ref={canvasRef}
        className="heat-map__canvas"
        role="img"
        aria-label="A grid of dots that warm from teal to yellow where you point"
        tabIndex={reducedMotion ? undefined : 0}
        aria-describedby={reducedMotion ? undefined : hintId}
      />
      {!reducedMotion && (
        <p id={hintId} className="heat-map__hint">Point at the dots, or select them and use the arrow keys.</p>
      )}
    </div>
  );
}
