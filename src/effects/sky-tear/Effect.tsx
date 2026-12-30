import { animate } from 'motion/react';
import { useEffect, useId, useRef } from 'react';
import dancers from '../../media/dancers.webp';
import sky from '../../media/sky.webp';
import { MainButton } from '../../lib/MainButton';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration } from '../../tokens/generated/tokens';
import './Effect.css';

interface Point {
  x: number;
  y: number;
}

/** The tear on mount, and the still frame: a ragged line across the sky. */
const DEMO_PATH: Point[] = [
  { x: 0.08, y: 0.3 },
  { x: 0.3, y: 0.42 },
  { x: 0.45, y: 0.36 },
  { x: 0.62, y: 0.55 },
  { x: 0.78, y: 0.5 },
  { x: 0.94, y: 0.7 },
];
/** Half the width of the tear, in pixels. Each point varies a little, like torn paper. */
const TEAR = 16;
/** The torn edge shows the paper's white core, this many pixels wide. */
const EDGE = 3;
/** Points closer than this, in pixels, are filled in, so a fast move leaves no gaps. */
const GAP = 4;
const KEY_STEP = 0.04;
const KEY_MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** A ragged blob around one point. The seed keeps its shape the same on every redraw. */
function blob(context: CanvasRenderingContext2D, x: number, y: number, radius: number, seed: number) {
  context.beginPath();
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const jag = 0.7 + 0.5 * Math.abs(Math.sin(seed * 12.9898 + i * 78.233));
    const px = x + Math.cos(angle) * radius * jag;
    const py = y + Math.sin(angle) * radius * jag;
    if (i === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
  context.fill();
}

export function SkyTear() {
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const points = useRef<Point[]>([]);
  const mend = useRef<() => void>(() => {});
  const hintId = useId();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const photo = new Image();
    photo.src = sky;
    let edgeColor = '';
    let width = 0;
    let height = 0;

    const tearAt = (point: Point, index: number) => {
      const x = point.x * width;
      const y = point.y * height;
      const radius = TEAR * (0.8 + 0.4 * Math.abs(Math.sin(index * 3.7)));
      // The white edge first, then the hole inside it. The edge only lands on sky that is
      // still there, so it never films over a hole that is already torn.
      context.globalCompositeOperation = 'source-atop';
      context.fillStyle = edgeColor;
      blob(context, x, y, radius + EDGE, index);
      context.globalCompositeOperation = 'destination-out';
      blob(context, x, y, radius, index);
      context.globalCompositeOperation = 'source-over';
    };

    const drawAll = () => {
      context.clearRect(0, 0, width, height);
      if (photo.complete && photo.naturalWidth > 0) {
        // Cover the box, like object-fit: cover.
        const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
        const w = photo.naturalWidth * scale;
        const h = photo.naturalHeight * scale;
        context.drawImage(photo, (width - w) / 2, (height - h) / 2, w, h);
      }
      points.current.forEach(tearAt);
    };

    const readEdge = () => (edgeColor = getComputedStyle(canvas).getPropertyValue('--color-sheen').trim());
    readEdge();
    photo.addEventListener('load', drawAll);
    const resize = new ResizeObserver(() => {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawAll();
    });
    resize.observe(canvas);
    const theme = new MutationObserver(() => {
      readEdge();
      drawAll();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const addPoint = (point: Point) => {
      const last = points.current.at(-1);
      // Fills in points between this one and the last, so the tear has no gaps.
      const steps = last ? Math.floor(Math.hypot((point.x - last.x) * width, (point.y - last.y) * height) / GAP) : 0;
      for (let i = 1; i <= steps; i++) {
        const t = i / (steps + 1);
        const between = { x: last!.x + (point.x - last!.x) * t, y: last!.y + (point.y - last!.y) * t };
        points.current.push(between);
        tearAt(between, points.current.length - 1);
      }
      points.current.push(point);
      tearAt(point, points.current.length - 1);
    };
    /** Starts a tear here, not joined to the last one. */
    const startAt = (point: Point) => {
      points.current.push(point);
      tearAt(point, points.current.length - 1);
    };

    let demo: ReturnType<typeof animate> | undefined;
    mend.current = () => {
      demo?.stop();
      points.current = [];
      drawAll();
    };

    // The pointer and keys start a new tear where they are, not joined to the last one.
    let joined = false;
    let keyPoint: Point = { x: 0.5, y: 0.5 };
    const fromPointer = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const point = { x: clamp((event.clientX - box.left) / box.width), y: clamp((event.clientY - box.top) / box.height) };
      // A mouse tears while it hovers. A finger or pen tears while it presses.
      if (event.pointerType !== 'mouse' && event.buttons === 0) return;
      demo?.stop();
      if (!joined) startAt(point);
      joined = true;
      addPoint(point);
      keyPoint = point;
    };
    const onLeave = () => (joined = false);
    const onKey = (event: KeyboardEvent) => {
      const move = KEY_MOVES[event.key];
      if (!move) return;
      // The arrows would also scroll the page.
      event.preventDefault();
      demo?.stop();
      if (!joined) startAt(keyPoint);
      joined = true;
      keyPoint = { x: clamp(keyPoint.x + move[0] * KEY_STEP), y: clamp(keyPoint.y + move[1] * KEY_STEP) };
      addPoint(keyPoint);
    };
    canvas.addEventListener('pointermove', fromPointer);
    canvas.addEventListener('pointerdown', fromPointer);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('blur', onLeave);
    canvas.addEventListener('keydown', onKey);

    const segments = DEMO_PATH.length - 1;
    const demoPoint = (t: number): Point => {
      const index = Math.min(segments - 1, Math.floor(t * segments));
      const local = t * segments - index;
      const from = DEMO_PATH[index]!;
      const to = DEMO_PATH[index + 1]!;
      return { x: from.x + (to.x - from.x) * local, y: from.y + (to.y - from.y) * local };
    };
    if (reducedMotion) {
      // The still frame shows the finished demo tear.
      for (let i = 0; i <= 120; i++) points.current.push(demoPoint(i / 120));
      drawAll();
    } else {
      startAt(DEMO_PATH[0]!);
      demo = animate(0, 1, {
        duration: duration.long,
        delay: duration.slow,
        ease: 'linear',
        onUpdate: (t) => addPoint(demoPoint(t)),
      });
    }

    return () => {
      demo?.stop();
      points.current = [];
      photo.removeEventListener('load', drawAll);
      resize.disconnect();
      theme.disconnect();
      canvas.removeEventListener('pointermove', fromPointer);
      canvas.removeEventListener('pointerdown', fromPointer);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('blur', onLeave);
      canvas.removeEventListener('keydown', onKey);
    };
  }, [reducedMotion]);

  return (
    <div className="sky-tear">
      <div className="sky-tear__frame">
        <img className="sky-tear__painting" src={dancers} alt="" draggable={false} />
        <canvas
          ref={canvasRef}
          className="sky-tear__sky"
          role="img"
          aria-label="A blue sky that tears where you point. Behind it is a picture of two people dancing in front of a white house."
          aria-describedby={hintId}
          tabIndex={0}
        />
      </div>
      <p id={hintId} className="sky-tear__hint">
        Move the pointer over the sky, or select it and use the arrow keys.
      </p>
      <MainButton onClick={() => mend.current()}>Mend the sky</MainButton>
    </div>
  );
}
