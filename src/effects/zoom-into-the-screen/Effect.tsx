import { animate, motion, useMotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import grassField from '../../media/grass-field.webp';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

/** On mount it flies in, holds the site for a moment, then flies back out. */
const DEMO_IN_MS = 600;
const DEMO_HOLD_MS = 1400;
const FLY = { duration: duration.slower * 1.4, ease: easing['in-out'] };

/** The desk's scale and shift that put the screen exactly over the frame, or the resting desk. */
function targetFor(zoomed: boolean, frame: HTMLElement, desk: HTMLElement, screen: HTMLElement) {
  if (!zoomed) return { scale: 1, x: 0, y: 0 };
  // Offset values ignore the desk's scale, so they stay exact while it moves.
  let left = 0;
  let top = 0;
  for (let el: HTMLElement | null = screen; el && el !== desk; el = el.offsetParent as HTMLElement | null) {
    left += el.offsetLeft;
    top += el.offsetTop;
  }
  const scale = frame.clientWidth / screen.offsetWidth;
  // The desk scales from its top left, so a point p lands at p * scale + shift.
  return {
    scale,
    x: frame.clientWidth / 2 - (left + screen.offsetWidth / 2) * scale,
    y: frame.clientHeight / 2 - (top + screen.offsetHeight / 2) * scale,
  };
}

export function ZoomIntoTheScreen() {
  const reducedMotion = useReducedMotion();
  const [zoomed, setZoomed] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const demoTimers = useRef<number[]>([]);
  /** Only a reader's own choice moves focus. The demo never does. */
  const moveFocus = useRef(false);
  const scale = useMotionValue(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    const frame = frameRef.current;
    const desk = deskRef.current;
    const screen = screenRef.current;
    if (!frame || !desk || !screen) return;
    const values = { scale, x, y };
    const target = targetFor(zoomed, frame, desk, screen);
    const options = reducedMotion ? { duration: 0 } : FLY;
    const moves = (['scale', 'x', 'y'] as const).map((key) => animate(values[key], target[key], options));

    // A new frame size, such as a turned phone, needs a new fit while the site fills it.
    let first = true;
    const resize = new ResizeObserver(() => {
      if (first || !zoomed) {
        first = false;
        return;
      }
      const fit = targetFor(true, frame, desk, screen);
      moves.forEach((move) => move.stop());
      scale.set(fit.scale);
      x.set(fit.x);
      y.set(fit.y);
    });
    resize.observe(frame);

    return () => {
      moves.forEach((move) => move.stop());
      resize.disconnect();
    };
  }, [zoomed, reducedMotion, scale, x, y]);

  // Focus moves at once, so it never falls to the page while the desk flies.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (zoomed ? backRef : openRef).current?.focus({ preventScroll: true });
  }, [zoomed]);

  useEffect(() => {
    if (reducedMotion) return;
    const timers = [
      window.setTimeout(() => setZoomed(true), DEMO_IN_MS),
      window.setTimeout(() => setZoomed(false), DEMO_IN_MS + FLY.duration * 1000 + DEMO_HOLD_MS),
    ];
    demoTimers.current = timers;
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedMotion]);

  /** Any use of the effect ends the demo, so it never takes a control away mid-use. */
  const stopDemo = () => demoTimers.current.forEach((timer) => window.clearTimeout(timer));

  const choose = (next: boolean) => {
    stopDemo();
    moveFocus.current = true;
    setZoomed(next);
  };

  return (
    <div ref={frameRef} className="zoom-screen" onFocusCapture={stopDemo} onPointerDown={stopDemo}>
      <motion.div ref={deskRef} className="zoom-screen__desk" style={{ scale, x, y, originX: 0, originY: 0 }}>
        <div className="zoom-screen__laptop">
          <div ref={screenRef} className="zoom-screen__screen">
            {/* Only the zoomed site is real content. On the desk it is a small picture. */}
            <div className="zoom-screen__site" aria-hidden={!zoomed}>
              <div className="zoom-screen__nav">
                <span className="zoom-screen__brand">Northlight</span>
                <span>Work · About · Contact</span>
              </div>
              <div className="zoom-screen__hero">
                <p className="zoom-screen__title">Films about open land</p>
                <img
                  className="zoom-screen__photo"
                  src={grassField}
                  alt="A person in a red scarf in a field of tall grass"
                  draggable={false}
                />
              </div>
            </div>
            {!zoomed && (
              <button
                ref={openRef}
                type="button"
                className="zoom-screen__open"
                aria-label="Zoom into the laptop screen"
                onClick={() => choose(true)}
              />
            )}
          </div>
          <span className="zoom-screen__base" aria-hidden="true" />
        </div>
      </motion.div>
      {zoomed && (
        <button ref={backRef} type="button" className="zoom-screen__back" onClick={() => choose(false)}>
          Back to the desk
        </button>
      )}
    </div>
  );
}
