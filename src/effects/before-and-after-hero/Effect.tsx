import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionStyle,
} from 'motion/react';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { SceneArt } from '../../lib/SceneArt';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

/** Where the divider starts, as a percentage of the width from the left. */
const START = 50;
/** On mount the divider shows more of each side once, then comes back. */
const DEMO = [START, 78, 24, START];
const KEY_STEPS: Record<string, (value: number) => number> = {
  ArrowLeft: (value) => value - 5,
  ArrowDown: (value) => value - 5,
  ArrowRight: (value) => value + 5,
  ArrowUp: (value) => value + 5,
  PageDown: (value) => value - 20,
  PageUp: (value) => value + 20,
  Home: () => 0,
  End: () => 100,
};

const clamp = (value: number) => Math.min(100, Math.max(0, value));
const valueText = (value: number) => `${Math.round(value)}% old hero, ${100 - Math.round(value)}% new hero`;

export function BeforeAndAfterHero() {
  const reducedMotion = useReducedMotion();
  const position = useMotionValue(START);
  const clip = useTransform(position, (value) => `inset(0 0 0 ${value}%)`);
  const left = useTransform(position, (value) => `${value}%`);
  // The line goes to the very edge, but the grip and its focus ring stop 1.5rem short, so
  // the frame never cuts them off. 1cqw is 1% of the frame's width.
  const gripShift = useTransform(
    position,
    (value) => `calc(clamp(1.5rem, ${value}cqw, 100cqw - 1.5rem) - ${value}cqw)`,
  );
  const frameRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    if (reducedMotion) return;
    const demo = animate(position, DEMO, {
      duration: 2.4,
      delay: duration.slow,
      ease: easing['in-out'],
      times: [0, 0.35, 0.75, 1],
    });
    return () => demo.stop();
  }, [reducedMotion, position]);

  // The divider moves many times per second, so this updates the attributes without a render.
  useMotionValueEvent(position, 'change', (value) => {
    handleRef.current?.setAttribute('aria-valuenow', String(Math.round(value)));
    handleRef.current?.setAttribute('aria-valuetext', valueText(value));
  });

  const moveTo = (value: number) => {
    position.stop();
    if (reducedMotion) position.set(clamp(value));
    else animate(position, clamp(value), { duration: duration.base, ease: easing.out });
  };

  const followPointer = (event: PointerEvent) => {
    const box = frameRef.current?.getBoundingClientRect();
    if (!box) return;
    position.stop();
    position.set(clamp(((event.clientX - box.left) / box.width) * 100));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = KEY_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    moveTo(step(position.get()));
  };

  return (
    <div
      ref={frameRef}
      className="before-and-after"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        // Without this, the mouse press that follows would take focus off the handle.
        event.preventDefault();
        dragging.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        // Focus lets the arrow keys take over after a drag.
        handleRef.current?.focus({ preventScroll: true });
        followPointer(event);
      }}
      onPointerMove={(event) => dragging.current && followPointer(event)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <div className="before-and-after__hero before-and-after__hero--old" role="group" aria-label="Old hero">
        <p className="before-and-after__brand">Acme Solutions</p>
        <p className="before-and-after__title before-and-after__title--old">Welcome to our website</p>
        <p className="before-and-after__text">We offer quality solutions for your business needs.</p>
      </div>
      <motion.div
        className="before-and-after__hero before-and-after__hero--new"
        role="group"
        aria-label="New hero"
        style={{ clipPath: clip }}
      >
        <SceneArt variant="sun" />
        <div className="before-and-after__card">
          <p className="before-and-after__title before-and-after__title--new">Make it move</p>
          <p className="before-and-after__text">Effects that people remember.</p>
        </div>
      </motion.div>
      <motion.div
        ref={handleRef}
        className="before-and-after__handle"
        // Motion sets CSS variables too, but its types only list known properties.
        style={{ left, x: '-50%', '--grip-shift': gripShift } as MotionStyle}
        role="slider"
        tabIndex={0}
        aria-label="Divider between the old and new hero"
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={START}
        aria-valuetext={valueText(START)}
        onKeyDown={onKeyDown}
      >
        <span className="before-and-after__grip" aria-hidden="true">
          ‹›
        </span>
      </motion.div>
    </div>
  );
}
