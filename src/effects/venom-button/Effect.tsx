import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useEffect, useId, useRef, type PointerEvent } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

interface Point {
  x: number;
  y: number;
}

/** The pointer to grab, 'flare' to reach out on all sides, or null to rest. */
type Target = Point | 'flare' | null;

/** The drawing is 360 by 220 units. The button sits in the middle, 144 by 48. */
const WIDTH = 360;
const HEIGHT = 220;
const BUTTON = { x: 108, y: 86, width: 144, height: 48 };

/** Each tendril grows from the button's edge, pointing out along `out`. */
const TENDRILS = [
  { base: { x: 108, y: 100 }, out: { x: -1, y: -0.2 } },
  { base: { x: 108, y: 122 }, out: { x: -1, y: 0.25 } },
  { base: { x: 252, y: 98 }, out: { x: 1, y: -0.25 } },
  { base: { x: 252, y: 120 }, out: { x: 1, y: 0.2 } },
  { base: { x: 148, y: 86 }, out: { x: -0.2, y: -1 } },
  { base: { x: 208, y: 86 }, out: { x: 0.3, y: -1 } },
  { base: { x: 166, y: 134 }, out: { x: -0.3, y: 1 } },
  { base: { x: 200, y: 134 }, out: { x: 0.2, y: 1 } },
];
/** A tendril reaches for a pointer within REACH units, and stretches MAX_LENGTH at most. */
const REACH = 160;
const MAX_LENGTH = 110;
const STUB = 8;
const FLARE = 52;

/** On mount a pretend pointer circles the button, then leaves. */
const DEMO: Point[] = [
  { x: 330, y: 40 },
  { x: 320, y: 190 },
  { x: 40, y: 185 },
  { x: 35, y: 35 },
];
const DEMO_START_MS = 400;
const DEMO_STEP_MS = 650;
const STILL_TARGET: Point = { x: 330, y: 40 };

type Tendril = (typeof TENDRILS)[number];

function tipFor({ base, out }: Tendril, target: Target): Point {
  const length = Math.hypot(out.x, out.y);
  const along = (reach: number) => ({ x: base.x + (out.x / length) * reach, y: base.y + (out.y / length) * reach });
  if (target === 'flare') return along(FLARE);
  if (!target) return along(STUB);
  const dx = target.x - base.x;
  const dy = target.y - base.y;
  const distance = Math.hypot(dx, dy);
  // Tendrils on the far side would have to pass through the button, so they rest.
  if (distance > REACH || dx * out.x + dy * out.y <= 0) return along(STUB);
  const scale = Math.min(1, MAX_LENGTH / distance);
  return { x: base.x + dx * scale, y: base.y + dy * scale };
}

/** A curve that leaves the button straight out, then bends toward the tip. */
function pathFor({ base, out }: Tendril, tip: Point, bend: number) {
  const dx = tip.x - base.x;
  const dy = tip.y - base.y;
  const length = Math.hypot(dx, dy);
  const outLength = Math.hypot(out.x, out.y);
  const c1 = {
    x: base.x + (out.x / outLength) * length * 0.45 - dy * 0.15 * bend,
    y: base.y + (out.y / outLength) * length * 0.45 + dx * 0.15 * bend,
  };
  const c2 = { x: tip.x - dx * 0.3 + dy * 0.2 * bend, y: tip.y - dy * 0.3 - dx * 0.2 * bend };
  const n = (value: number) => value.toFixed(1);
  return `M${n(base.x)} ${n(base.y)}C${n(c1.x)} ${n(c1.y)} ${n(c2.x)} ${n(c2.y)} ${n(tip.x)} ${n(tip.y)}`;
}

function TendrilShape({
  tendril,
  bend,
  target,
  reducedMotion,
}: {
  tendril: Tendril;
  bend: number;
  target: MotionValue<Target>;
  reducedMotion: boolean;
}) {
  const start = tipFor(tendril, reducedMotion ? STILL_TARGET : null);
  // A soft spring makes the tendril whip a little past the pointer, then settle.
  const x = useSpring(start.x, { stiffness: 110, damping: 13 });
  const y = useSpring(start.y, { stiffness: 110, damping: 13 });
  const d = useTransform(() => pathFor(tendril, { x: x.get(), y: y.get() }, bend));

  useMotionValueEvent(target, 'change', (next) => {
    if (reducedMotion) return;
    const tip = tipFor(tendril, next);
    x.set(tip.x);
    y.set(tip.y);
  });

  return (
    <>
      <motion.path d={d} className="venom-button__tendril" />
      <motion.circle cx={x} cy={y} r={5} className="venom-button__tip" />
    </>
  );
}

export function VenomButton() {
  const reducedMotion = useReducedMotion();
  const target = useMotionValue<Target>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // React's ids can hold characters that a CSS url() does not accept.
  const filterId = `venom${useId().replace(/[^\w-]/g, '')}`;

  useEffect(() => {
    if (reducedMotion) return;
    const steps = [...DEMO, null];
    timers.current = steps.map((point, index) =>
      setTimeout(() => target.set(point), DEMO_START_MS + index * DEMO_STEP_MS),
    );
    return () => timers.current.forEach(clearTimeout);
  }, [reducedMotion, target]);

  const takeOver = (next: Target) => {
    if (reducedMotion) return;
    timers.current.forEach(clearTimeout);
    target.set(next);
  };

  const follow = (event: PointerEvent) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    takeOver({
      x: ((event.clientX - box.left) / box.width) * WIDTH,
      y: ((event.clientY - box.top) / box.height) * HEIGHT,
    });
  };

  return (
    <div className="venom-button" onPointerMove={follow} onPointerDown={follow} onPointerLeave={() => takeOver(null)}>
      <svg
        ref={svgRef}
        className="venom-button__drawing"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        aria-hidden="true"
        focusable="false"
      >
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
          {/* Multiplies alpha by 20, then subtracts 8: the blur joins the parts into one body. */}
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter>
        <g filter={`url(#${filterId})`}>
          <rect className="venom-button__body" {...BUTTON} rx={BUTTON.height / 2} />
          {TENDRILS.map((tendril, index) => (
            <TendrilShape
              key={index}
              tendril={tendril}
              bend={index % 2 === 0 ? 1 : -1}
              target={target}
              reducedMotion={reducedMotion}
            />
          ))}
        </g>
      </svg>
      <button
        type="button"
        className="venom-button__button"
        onFocus={(event) => {
          // A mouse click also moves focus, but then the tendrils should follow the pointer.
          if (event.currentTarget.matches(':focus-visible')) takeOver('flare');
        }}
        onBlur={() => takeOver(null)}
      >
        Join the hive
      </button>
    </div>
  );
}
