import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration } from '../../tokens/generated/tokens';
import './Effect.css';

gsap.registerPlugin(ScrollTrigger);

/** Far to near. `rise` is how far a layer moves up, as a percentage of its height. */
const LAYERS = [
  { name: 'sun', rise: 2, path: 'M250 34a26 26 0 1 0 .1 0Z' },
  { name: 'far', rise: 6, path: 'M0 125 70 80 130 118 205 66 285 122 345 88 400 120V400H0Z' },
  { name: 'middle', rise: 14, path: 'M0 165Q90 120 190 160T400 145V400H0Z' },
  {
    name: 'near',
    rise: 22,
    path: 'M0 240 25 240 45 180 65 236 80 236 105 165 130 234 260 238 285 190 310 240 325 240 350 170 375 242 400 242V400H0Z',
  },
];

const STOP_EVENTS = ['wheel', 'pointerdown', 'touchstart', 'keydown', 'focus'];

export function Parallax() {
  const reducedMotion = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (reducedMotion || !box) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '.parallax__track',
          scroller: box,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
      for (const { name, rise } of LAYERS) {
        timeline.to(`.parallax__layer--${name}`, { yPercent: -rise }, 0);
      }
    }, box);

    const demo = gsap.to(box, {
      scrollTop: box.scrollHeight - box.clientHeight,
      delay: duration.slow,
      duration: duration.long,
      ease: 'power2.inOut',
    });
    const stopDemo = () => demo.kill();
    for (const type of STOP_EVENTS) box.addEventListener(type, stopDemo, { passive: true });

    return () => {
      for (const type of STOP_EVENTS) box.removeEventListener(type, stopDemo);
      demo.kill();
      context.revert();
    };
  }, [reducedMotion]);

  const layers = LAYERS.map(({ name, rise, path }) => (
    <svg
      key={name}
      className={`parallax__layer parallax__layer--${name}`}
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      style={reducedMotion ? { transform: `translateY(-${rise}%)` } : undefined}
    >
      <path d={path} />
    </svg>
  ));

  if (reducedMotion) {
    return (
      <div className="parallax" role="img" aria-label="Hills and trees in front of the sun">
        <div className="parallax__view">{layers}</div>
      </div>
    );
  }

  return (
    <div
      ref={boxRef}
      className="parallax"
      role="region"
      aria-label="Hills and trees in front of the sun. Scroll to move the layers."
      tabIndex={0}
    >
      <div className="parallax__track">
        <div className="parallax__view">
          {layers}
          <span className="parallax__hint">Scroll here</span>
        </div>
      </div>
    </div>
  );
}
