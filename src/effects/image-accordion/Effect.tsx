import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { PHOTOS } from '../../media/photos';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

const ITEMS = PHOTOS.slice(0, 5);
/** The open photo takes this many shares of the width, and each closed one takes 1. */
const OPEN_GROW = 5;
const START = 2;
/** On mount each photo opens in turn, then the middle one stays open. */
const DEMO_ORDER = [0, 1, 2, 3, 4, START];
const DEMO_STEP_MS = 650;

export function ImageAccordion() {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(reducedMotion ? START : 0);
  const [demo, setDemo] = useState(!reducedMotion);

  useEffect(() => {
    if (!demo) return;
    const timers = DEMO_ORDER.map((index, step) =>
      window.setTimeout(() => setOpen(index), (step + 1) * DEMO_STEP_MS),
    );
    timers.push(window.setTimeout(() => setDemo(false), DEMO_ORDER.length * DEMO_STEP_MS));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [demo]);

  const choose = (index: number) => {
    setDemo(false);
    setOpen(index);
  };

  const transition = reducedMotion ? { duration: 0 } : { duration: duration.slower, ease: easing.out };

  return (
    <ul className="image-accordion" aria-label="Photo gallery">
      {ITEMS.map((photo, index) => (
        <motion.li
          key={photo.title}
          className="image-accordion__item"
          initial={false}
          animate={{ flexGrow: index === open ? OPEN_GROW : 1 }}
          transition={transition}
        >
          <button
            type="button"
            className="image-accordion__button"
            aria-pressed={index === open}
            onPointerEnter={(event) => event.pointerType === 'mouse' && choose(index)}
            onFocus={() => choose(index)}
            onClick={() => choose(index)}
          >
            <img className="image-accordion__photo" src={photo.src} alt="" draggable={false} />
            <motion.span
              className="image-accordion__caption"
              initial={false}
              animate={{ opacity: index === open ? 1 : 0 }}
              transition={transition}
            >
              {photo.alt}
            </motion.span>
          </button>
        </motion.li>
      ))}
    </ul>
  );
}
