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

export function ZoomIntoTheScreen() {
  const reducedMotion = useReducedMotion();
  const [zoomed, setZoomed] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const demoTimers = useRef<number[]>([]);
  const screenRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const scale = useMotionValue(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  /** Only a reader's own click moves focus. The demo never does. */
  const moveFocus = useRef(false);

  useEffect(() => {
    const frame = frameRef.current;
    const desk = deskRef.current;
    const screen = screenRef.current;
    if (!frame || !desk || !screen) return;
    // Offset values ignore the desk's scale, so they stay exact while it moves.
    let left = 0;
    let top = 0;
    for (let el: HTMLElement | null = screen; el && el !== desk; el = el.offsetParent as HTMLElement | null) {
      left += el.offsetLeft;
      top += el.offsetTop;
    }
    const fit = frame.clientWidth / screen.offsetWidth;
    // The desk scales from its top left, so a point p lands at p * scale + shift.
    const target = zoomed
      ? {
          scale: fit,
          x: frame.clientWidth / 2 - (left + screen.offsetWidth / 2) * fit,
          y: frame.clientHeight / 2 - (top + screen.offsetHeight / 2) * fit,
        }
      : { scale: 1, x: 0, y: 0 };
    const options = reducedMotion ? { duration: 0 } : FLY;
    const moves = [
      animate(scale, target.scale, options),
      animate(x, target.x, options),
      animate(y, target.y, {
        ...options,
        onComplete: () => {
          if (!moveFocus.current) return;
          moveFocus.current = false;
          (zoomed ? backRef : screenRef).current?.focus({ preventScroll: true });
        },
      }),
    ];
    return () => moves.forEach((move) => move.stop());
  }, [zoomed, reducedMotion, scale, x, y]);

  useEffect(() => {
    if (reducedMotion) return;
    const timers = [
      window.setTimeout(() => setZoomed(true), DEMO_IN_MS),
      window.setTimeout(() => setZoomed(false), DEMO_IN_MS + FLY.duration * 1000 + DEMO_HOLD_MS),
    ];
    demoTimers.current = timers;
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedMotion]);

  const choose = (next: boolean) => {
    demoTimers.current.forEach((timer) => window.clearTimeout(timer));
    moveFocus.current = true;
    setZoomed(next);
  };

  return (
    <div ref={frameRef} className="zoom-screen">
      <motion.div ref={deskRef} className="zoom-screen__desk" style={{ scale, x, y, originX: 0, originY: 0 }}>
        <div className="zoom-screen__laptop">
          <button
            ref={screenRef}
            type="button"
            className="zoom-screen__screen"
            aria-label="Zoom into the laptop screen"
            tabIndex={zoomed ? -1 : 0}
            onClick={() => !zoomed && choose(true)}
          >
            <span className="zoom-screen__site" aria-hidden="true">
              <span className="zoom-screen__nav">
                <span className="zoom-screen__brand">Northlight</span>
                <span>Work · About · Contact</span>
              </span>
              <span className="zoom-screen__hero">
                <span className="zoom-screen__title">Films about open land</span>
                <img className="zoom-screen__photo" src={grassField} alt="" draggable={false} />
              </span>
            </span>
          </button>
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
