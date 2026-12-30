import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  type MotionValue,
} from 'motion/react';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

interface Point {
  x: number;
  y: number;
}

/** A point in the window to look at, or null to look straight ahead. */
type Target = MotionValue<Point | null>;

const FRIENDS = ['tall', 'round', 'wide'];

/** Where the eyes look on mount, in group widths and heights from its center. */
const LOOK_AROUND: Point[] = [
  { x: -1, y: -0.4 },
  { x: 1, y: -0.6 },
  { x: 0.7, y: 1 },
  { x: -0.6, y: 1 },
];
const LOOK_MS = 600;

const centerOf = (element: Element): Point => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

function Eye({ target }: { target: Target }) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(0, { stiffness: 260, damping: 22 });
  const y = useSpring(0, { stiffness: 260, damping: 22 });

  useMotionValueEvent(target, 'change', (point) => {
    if (!ref.current) return;
    const eye = centerOf(ref.current);
    const dx = point ? point.x - eye.x : 0;
    const dy = point ? point.y - eye.y : 0;
    const distance = Math.hypot(dx, dy);
    // The pupil stops short of the rim, and moves less when the target is very near.
    const reach = ref.current.offsetWidth * 0.24 * Math.min(1, distance / 60);
    x.set(distance && (dx / distance) * reach);
    y.set(distance && (dy / distance) * reach);
  });

  return (
    <span ref={ref} className="eyes__eye">
      <motion.span className="eyes__pupil" style={{ x, y }} />
    </span>
  );
}

export function EyesThatFollowYou() {
  const reducedMotion = useReducedMotion();
  const groupRef = useRef<HTMLDivElement>(null);
  const target: Target = useMotionValue<Point | null>(null);

  useEffect(() => {
    const group = groupRef.current;
    if (reducedMotion || !group) return;

    const timers = [...LOOK_AROUND, null].map((look, index) =>
      setTimeout(() => {
        const center = centerOf(group);
        target.set(
          look && {
            x: center.x + look.x * group.offsetWidth,
            y: center.y + look.y * group.offsetHeight,
          },
        );
      }, 200 + index * LOOK_MS),
    );
    const lookAt = (point: Point) => {
      timers.forEach(clearTimeout);
      target.set(point);
    };
    const followPointer = (event: PointerEvent) => lookAt({ x: event.clientX, y: event.clientY });
    const followFocus = ({ target: focused }: FocusEvent) => {
      // A mouse click also moves focus, but then the eyes should stay on the cursor.
      if (focused instanceof Element && focused.matches(':focus-visible')) lookAt(centerOf(focused));
    };

    window.addEventListener('pointermove', followPointer);
    window.addEventListener('focusin', followFocus);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('pointermove', followPointer);
      window.removeEventListener('focusin', followFocus);
    };
  }, [reducedMotion, target]);

  return (
    <div ref={groupRef} className="eyes" role="img" aria-label="Three friendly shapes with eyes">
      {FRIENDS.map((friend) => (
        <span key={friend} className={`eyes__friend eyes__friend--${friend}`}>
          <Eye target={target} />
          <Eye target={target} />
        </span>
      ))}
    </div>
  );
}
