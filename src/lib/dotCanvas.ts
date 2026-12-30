import { cancelFrame, frame, type FrameData } from 'motion';

/** A point that the dots react to, in fractions of the canvas width and height. */
export interface Probe {
  x: number;
  y: number;
}

/** The dots and how they move. Each canvas effect gives one of these. */
export interface DotScene<Color extends string> {
  /** Token names without `--color-`, such as `accent`. */
  colors: readonly Color[];
  /** Moves the dots on by `seconds`. Returns true while anything still moves. */
  step(seconds: number, probe: Probe | null): boolean;
  /** Sets the dots to where they settle while the probe stays at `probe`. */
  pose(probe: Probe): void;
  draw(context: CanvasRenderingContext2D, width: number, height: number, colors: Record<Color, string>): void;
}

/** The demo probe sweeps across once on mount, so readers see the effect before using it. */
const DEMO_START_MS = 400;
const DEMO_MS = 2000;
/** After an arrow key, the probe acts this long, then the dots settle. */
const KEY_HOLD_MS = 1200;
const KEY_STEP = 0.08;

const demoAt = (t: number): Probe => ({ x: 0.15 + 0.7 * t, y: 0.5 + 0.25 * Math.sin(t * Math.PI * 2) });
const clamp = (value: number) => Math.min(1, Math.max(0, value));

const KEY_MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Canvas has no CSS colors, so this reads the tokens from the page. */
function readColors<Color extends string>(element: Element, names: readonly Color[]) {
  const style = getComputedStyle(element);
  return Object.fromEntries(
    names.map((name) => [name, style.getPropertyValue(`--color-${name}`).trim()]),
  ) as Record<Color, string>;
}

/**
 * Draws the scene on the canvas and moves it with the pointer, the arrow keys and a demo
 * on mount. With `still` set, it draws one still frame of the probe at `stillProbe` and
 * ignores input. Returns a function that stops everything.
 */
export function runDotCanvas<Color extends string>(
  canvas: HTMLCanvasElement,
  scene: DotScene<Color>,
  { still, stillProbe }: { still: boolean; stillProbe: Probe },
): () => void {
  const context = canvas.getContext('2d');
  if (!context) return () => {};
  let colors = readColors(canvas, scene.colors);
  let width = 0;
  let height = 0;
  const draw = () => {
    context.clearRect(0, 0, width, height);
    scene.draw(context, width, height, colors);
  };

  const resize = new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  });
  resize.observe(canvas);
  // The theme switch changes the tokens but not the canvas, so redraw with the new colors.
  const theme = new MutationObserver(() => {
    colors = readColors(canvas, scene.colors);
    draw();
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  if (still) {
    scene.pose(stillProbe);
    return () => {
      resize.disconnect();
      theme.disconnect();
    };
  }

  const mountedAt = performance.now();
  let demo = true;
  let pointer: Probe | null = null;
  let keyProbe: Probe = { x: 0.5, y: 0.5 };
  let keyUntil = 0;
  let running = false;

  const probeAt = (now: number): Probe | null => {
    if (pointer) return pointer;
    if (now < keyUntil) return keyProbe;
    const t = (now - mountedAt - DEMO_START_MS) / DEMO_MS;
    if (demo && t >= 0 && t <= 1) return demoAt(t);
    return null;
  };
  const demoWaiting = (now: number) => demo && now - mountedAt < DEMO_START_MS + DEMO_MS;

  const tick = ({ delta }: FrameData) => {
    const now = performance.now();
    const probe = probeAt(now);
    // A long gap, such as a hidden tab, would make the dots jump.
    const moving = scene.step(Math.min(delta, 50) / 1000, probe);
    draw();
    if (!moving && !probe && !demoWaiting(now)) stop();
  };
  const start = () => {
    if (running) return;
    running = true;
    frame.update(tick, true);
  };
  const stop = () => {
    running = false;
    cancelFrame(tick);
  };

  const onPointer = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    demo = false;
    pointer = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
    start();
  };
  const onLeave = () => {
    pointer = null;
    start();
  };
  const onKey = (event: KeyboardEvent) => {
    const move = KEY_MOVES[event.key];
    if (!move) return;
    // The arrows would also scroll the page.
    event.preventDefault();
    demo = false;
    keyProbe = { x: clamp(keyProbe.x + move[0] * KEY_STEP), y: clamp(keyProbe.y + move[1] * KEY_STEP) };
    keyUntil = performance.now() + KEY_HOLD_MS;
    start();
  };

  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointercancel', onLeave);
  canvas.addEventListener('keydown', onKey);
  start();

  return () => {
    stop();
    resize.disconnect();
    theme.disconnect();
    canvas.removeEventListener('pointermove', onPointer);
    canvas.removeEventListener('pointerdown', onPointer);
    canvas.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('pointercancel', onLeave);
    canvas.removeEventListener('keydown', onKey);
  };
}
