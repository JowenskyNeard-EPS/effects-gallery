import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration } from '../../tokens/generated/tokens';
import './Effect.css';

gsap.registerPlugin(ScrollTrigger);

/** Top to bottom. Each part is a flat tile seen from above at an angle. */
const PARTS = [
  { name: 'glass', label: 'Cover glass', inset: 0 },
  { name: 'display', label: 'Display', inset: 6 },
  { name: 'frame', label: 'Frame', inset: 0 },
  { name: 'battery', label: 'Battery', inset: 28 },
  { name: 'back', label: 'Back panel', inset: 0 },
];
const CENTER_X = 160;
const CENTER_Y = 150;
const HALF_W = 100;
const HALF_H = 50;
/** Space between parts when the phone is put together, and when it is apart. */
const CLOSED_GAP = 5;
const OPEN_GAP = 42;
const THICKNESS = 6;
/** The demo scroll takes longer than one token, so both halves are easy to follow. */
const DEMO_SECONDS = duration.long * 2;
const STOP_EVENTS = ['wheel', 'pointerdown', 'touchstart', 'keydown', 'focus'];

const offset = (index: number, gap: number) => (index - (PARTS.length - 1) / 2) * gap;

/** A diamond: the tile's top face, made smaller by `inset`. */
function face(y: number, inset: number) {
  const w = HALF_W - inset;
  const h = HALF_H - inset / 2;
  return `${CENTER_X - w},${y} ${CENTER_X},${y - h} ${CENTER_X + w},${y} ${CENTER_X},${y + h}`;
}

export function ExplodedView() {
  const reducedMotion = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (reducedMotion || !box) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: 'power1.inOut' },
        scrollTrigger: {
          trigger: '.exploded-view__track',
          scroller: box,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
      // The first half takes the phone apart. The second half puts it back together.
      PARTS.forEach(({ name }, index) => {
        const apart = offset(index, OPEN_GAP) - offset(index, CLOSED_GAP);
        timeline.to(`.exploded-view__part--${name}`, { y: apart, duration: 1 }, 0);
        timeline.to(`.exploded-view__part--${name}`, { y: 0, duration: 1 }, 1.4);
      });
      timeline.to('.exploded-view__label', { opacity: 1, duration: 0.4, stagger: 0.05 }, 0.6);
      timeline.to('.exploded-view__label', { opacity: 0, duration: 0.3 }, 1.4);
    }, box);

    const demo = gsap.to(box, {
      scrollTop: box.scrollHeight - box.clientHeight,
      delay: duration.slow,
      duration: DEMO_SECONDS,
      ease: 'power1.inOut',
    });
    const stopDemo = () => demo.kill();
    for (const type of STOP_EVENTS) box.addEventListener(type, stopDemo, { passive: true });

    return () => {
      for (const type of STOP_EVENTS) box.removeEventListener(type, stopDemo);
      demo.kill();
      context.revert();
    };
  }, [reducedMotion]);

  // The still frame shows the phone apart, with every label.
  const gap = reducedMotion ? OPEN_GAP : CLOSED_GAP;
  const drawing = (
    <svg className="exploded-view__drawing" viewBox="0 0 400 300" aria-hidden="true">
      {/* Drawn from the bottom up, so upper parts cover lower ones. */}
      {[...PARTS].reverse().map(({ name, label, inset }) => {
        const index = PARTS.findIndex((part) => part.name === name);
        const y = CENTER_Y + offset(index, gap);
        return (
          <g key={name}>
            <g className={`exploded-view__part exploded-view__part--${name}`}>
              <polygon className="exploded-view__side" points={face(y + THICKNESS, inset)} />
              <polygon className="exploded-view__face" points={face(y, inset)} />
            </g>
            <g className="exploded-view__label" style={reducedMotion ? { opacity: 1 } : undefined}>
              <line x1={CENTER_X + HALF_W + 8} y1={CENTER_Y + offset(index, OPEN_GAP)} x2={292} y2={CENTER_Y + offset(index, OPEN_GAP)} />
              <text x={298} y={CENTER_Y + offset(index, OPEN_GAP)} dominantBaseline="middle">
                {label}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
  const parts = (
    <ul className="visually-hidden">
      {PARTS.map(({ label }) => (
        <li key={label}>{label}</li>
      ))}
    </ul>
  );

  if (reducedMotion) {
    return (
      <div className="exploded-view" role="region" aria-label="A phone taken apart into five labeled parts">
        <div className="exploded-view__view">
          {drawing}
          {parts}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={boxRef}
      className="exploded-view"
      role="region"
      aria-label="A phone and its five parts. Scroll to take it apart and put it back together."
      tabIndex={0}
    >
      <div className="exploded-view__track">
        <div className="exploded-view__view">
          {drawing}
          {parts}
          <span className="exploded-view__hint">Scroll here</span>
        </div>
      </div>
    </div>
  );
}
