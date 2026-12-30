import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { PHOTOS, type Photo } from '../../media/photos';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { easing } from '../../tokens/generated/tokens';
import './Effect.css';

/** The orbit, as a percentage of the frame's width and height from its center. */
const RADIUS_X = 38;
const RADIUS_Y = 32;
/** One full orbit while playing, in seconds. Slow, so the photos stay easy to look at. */
const TURN_SECONDS = 40;
/** On mount the photos move an eighth of a turn, then stop. */
const DEMO_TURN = 0.125;
const DEMO_SECONDS = 4;

function OrbitCard({ photo, index, turn }: { photo: Photo; index: number; turn: MotionValue<number> }) {
  const angle = useTransform(turn, (value) => (value + index / PHOTOS.length) * Math.PI * 2);
  const left = useTransform(angle, (a) => `${50 + Math.cos(a) * RADIUS_X}%`);
  const top = useTransform(angle, (a) => `${50 + Math.sin(a) * RADIUS_Y}%`);
  // Photos low on the orbit are near the reader: larger, and in front of the headline.
  const scale = useTransform(angle, (a) => 0.8 + 0.2 * Math.sin(a));
  const zIndex = useTransform(angle, (a) => (Math.sin(a) > 0 ? 2 : 0));

  return (
    <motion.li className="spiral-gallery__card" style={{ left, top, scale, zIndex, x: '-50%', y: '-50%' }}>
      <img className="spiral-gallery__photo" src={photo.src} alt={photo.alt} draggable={false} />
    </motion.li>
  );
}

export function SpiralGallery() {
  const reducedMotion = useReducedMotion();
  const turn = useMotionValue(0);
  const [playing, setPlaying] = useState(false);
  const demo = useRef<ReturnType<typeof animate> | null>(null);

  useEffect(() => {
    if (reducedMotion) return;
    demo.current = animate(turn, DEMO_TURN, { duration: DEMO_SECONDS, ease: easing['in-out'] });
    return () => demo.current?.stop();
  }, [reducedMotion, turn]);

  useEffect(() => {
    if (!playing) return;
    demo.current?.stop();
    const from = turn.get();
    // Linear and endless while playing. The reader stops it with the same button.
    const orbit = animate(turn, from + 1, { duration: TURN_SECONDS, ease: 'linear', repeat: Infinity });
    return () => orbit.stop();
  }, [playing, turn]);

  return (
    <div className="spiral-gallery">
      <div className="spiral-gallery__frame">
        <h2 className="spiral-gallery__headline">Selected work</h2>
        <ul className="spiral-gallery__orbit" aria-label="Projects">
          {PHOTOS.map((photo, index) => (
            <OrbitCard key={photo.title} photo={photo} index={index} turn={turn} />
          ))}
        </ul>
      </div>
      {!reducedMotion && (
        <button
          type="button"
          className="spiral-gallery__toggle"
          aria-pressed={playing}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
      )}
    </div>
  );
}
