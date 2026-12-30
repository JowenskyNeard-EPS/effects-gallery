import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useId, useState } from 'react';
import { SceneArt } from '../../lib/SceneArt';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

// Pixels, because the bend needs exact places. The CSS uses the same sizes.
const CARD = { width: 288, height: 176 };
/** The point behind the button where the card disappears. */
const MOUTH = { left: 206, right: 250, y: 254 };
const SLICES = Array.from({ length: 16 }, (_, index) => index);
const SLICE_HEIGHT = CARD.height / SLICES.length;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => clamp(value) ** 2 * (3 - 2 * clamp(value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** Where the top of a slice is. Low slices leave first, which stretches the card. */
function sliceTop(slice: number, progress: number) {
  const share = slice / SLICES.length;
  const pull = clamp(progress * 1.6 - (1 - share) * 0.6);
  return mix(share * CARD.height, MOUTH.y, pull ** 2);
}

/** The left and right edges of the funnel at one height. */
function funnel(y: number, progress: number) {
  const narrowing = smooth(y / MOUTH.y) * smooth(progress / 0.4);
  return {
    left: mix(0, MOUTH.left, narrowing),
    right: mix(CARD.width, MOUTH.right, narrowing),
  };
}

/** Turns a flat slice into a shape with slanted sides, so its edges meet the next slice. */
function sliceTransform(slice: number, progress: number) {
  const y = sliceTop(slice, progress);
  const nextY = sliceTop(slice + 1, progress);
  const top = funnel(y, progress);
  const bottom = funnel(nextY, progress);
  const topWidth = top.right - top.left;
  // Perspective makes the lower edge narrower than the upper edge by this ratio.
  const ratio = topWidth / (bottom.right - bottom.left);
  const slantX = (ratio * bottom.left - top.left) / SLICE_HEIGHT;
  const scaleY = (ratio * nextY - y) / SLICE_HEIGHT;
  const perspective = (ratio - 1) / SLICE_HEIGHT;
  return `matrix3d(${topWidth / CARD.width},0,0,0, ${slantX},${scaleY},0,${perspective}, 0,0,1,0, ${top.left},${y},0,1)`;
}

function CardContent() {
  return (
    <>
      <span className="genie-effect__art">
        <SceneArt variant="hills" />
      </span>
      <span className="genie-effect__title">Postcard</span>
      <span>Two days in the hills.</span>
    </>
  );
}

function Slice({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const transform = useTransform(progress, (value) => sliceTransform(index, value));
  return (
    // One extra pixel covers the hairline gap between two slices.
    <motion.div className="genie-effect__slice" style={{ transform, height: SLICE_HEIGHT + 1 }}>
      <div className="genie-effect__card" style={{ marginTop: -index * SLICE_HEIGHT }}>
        <CardContent />
      </div>
    </motion.div>
  );
}

export function GenieEffect() {
  const reducedMotion = useReducedMotion();
  const [view, setView] = useState<'demo' | 'open' | 'closed'>('demo');
  const open = view !== 'closed';
  const cardId = useId();
  /** 0 is open and 1 is inside the button. */
  const progress = useMotionValue(0);
  const cardVisibility = useTransform(progress, (value) => (value === 0 ? 'visible' : 'hidden'));
  const slicesVisibility = useTransform(progress, (value) =>
    value === 0 || value === 1 ? 'hidden' : 'visible',
  );
  const buttonScale = useTransform(progress, [0.75, 0.9, 1], [1, 1.08, 1]);

  useEffect(() => {
    const target = view === 'closed' ? 1 : 0;
    if (reducedMotion) {
      progress.jump(target);
      return;
    }
    const controls =
      view === 'demo'
        ? animate(progress, [0, 1, 1, 0], { duration: 3, delay: 0.4, times: [0, 0.35, 0.65, 1] })
        : animate(progress, target, { duration: duration.slower, ease: easing['in-out'] });
    return () => controls.stop();
  }, [view, reducedMotion, progress]);

  return (
    <div className="genie-effect">
      <motion.div id={cardId} className="genie-effect__card" style={{ visibility: cardVisibility }}>
        <CardContent />
      </motion.div>
      <motion.div
        className="genie-effect__slices"
        style={{ visibility: slicesVisibility }}
        aria-hidden="true"
      >
        {SLICES.map((index) => (
          <Slice key={index} index={index} progress={progress} />
        ))}
      </motion.div>
      <motion.button
        className="genie-effect__button"
        type="button"
        style={{ scale: buttonScale }}
        aria-expanded={open}
        aria-controls={cardId}
        onClick={() => setView(open ? 'closed' : 'open')}
      >
        Postcard
      </motion.button>
    </div>
  );
}
