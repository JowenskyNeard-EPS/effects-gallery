import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

/** Each fall: its height in pixels and its time in seconds. Lower bounces are quicker. */
const FALLS = [
  { height: 150, time: 0.42 },
  { height: 84, time: 0.31 },
  { height: 36, time: 0.2 },
  { height: 10, time: 0.11 },
];
const CONTACT_TIME = 0.16;
/** How much the first, hardest landing changes the ball's height. */
const MAX_CHANGE = 0.45;

/** Turns the falls into keyframes: fall, press flat, spring up, and so on. */
function buildBounce() {
  const y = [-FALLS[0]!.height];
  const stretch = [1];
  const times = [0];
  const ease: ('easeIn' | 'easeOut')[] = [];
  let now = 0;
  const add = (after: number, nextY: number, nextStretch: number, nextEase: 'easeIn' | 'easeOut') => {
    now += after;
    y.push(nextY);
    stretch.push(nextStretch);
    times.push(now);
    ease.push(nextEase);
  };

  FALLS.forEach(({ height, time }, index) => {
    const change = MAX_CHANGE * Math.sqrt(height / FALLS[0]!.height);
    const next = FALLS[index + 1];
    add(time, 0, 1 + change / 2, 'easeIn');
    add(CONTACT_TIME / 2, 0, 1 - change, 'easeOut');
    add(CONTACT_TIME / 2, 0, next ? 1 + change / 3 : 1, 'easeIn');
    if (next) add(next.time, -next.height, 1, 'easeOut');
  });
  return { y, stretch, options: { duration: now, times: times.map((t) => t / now), ease } };
}

const BOUNCE = buildBounce();

export function SquashAndStretch() {
  const reducedMotion = useReducedMotion();
  const y = useMotionValue(reducedMotion ? 0 : BOUNCE.y[0]!);
  const scaleY = useMotionValue(1);
  // Width times height stays the same, so the ball never seems to gain or lose material.
  const scaleX = useTransform(scaleY, (value) => 1 / value);
  const shadowScale = useTransform(y, [BOUNCE.y[0]!, 0], [0.45, 1]);
  const shadowOpacity = useTransform(y, [BOUNCE.y[0]!, 0], [0.35, 1]);

  useEffect(() => {
    if (reducedMotion) {
      y.jump(0);
      scaleY.jump(1);
      return;
    }
    const fall = animate(y, BOUNCE.y, BOUNCE.options);
    const squash = animate(scaleY, BOUNCE.stretch, BOUNCE.options);
    return () => {
      fall.stop();
      squash.stop();
    };
  }, [reducedMotion, y, scaleY]);

  return (
    <div className="squash-and-stretch" role="img" aria-label="A ball that lands and comes to rest">
      <motion.span
        className="squash-and-stretch__shadow"
        style={{ scaleX: shadowScale, opacity: shadowOpacity }}
      />
      <motion.span className="squash-and-stretch__ball" style={{ y, scaleX, scaleY }} />
    </div>
  );
}
