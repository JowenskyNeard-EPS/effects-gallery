import { cancelFrame, frame, type FrameData } from 'motion';
import { motion } from 'motion/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import treeHouse from '../../media/tree-house.webp';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import { createScene, type ParticleColor, type Season } from './seasons';
import './Effect.css';

/** Every filter lists the same functions in the same order, so the browser can fade between them. */
const SEASONS: { id: Season; label: string; filter: string; alt: string }[] = [
  { id: 'spring', label: 'Spring', filter: 'sepia(0) hue-rotate(0deg) saturate(1.1) brightness(1.04) contrast(1) grayscale(0)', alt: 'flowers open on the grass' },
  { id: 'summer', label: 'Summer', filter: 'sepia(0) hue-rotate(0deg) saturate(1.3) brightness(1.06) contrast(1) grayscale(0)', alt: 'warm light rises from the grass' },
  { id: 'autumn', label: 'Autumn', filter: 'sepia(0.35) hue-rotate(-20deg) saturate(1.3) brightness(1) contrast(1) grayscale(0)', alt: 'orange and yellow leaves blow past' },
  { id: 'winter', label: 'Winter', filter: 'sepia(0) hue-rotate(0deg) saturate(1) brightness(1.08) contrast(0.9) grayscale(0.65)', alt: 'snow falls over the hill' },
];
const START: Season = 'winter';
const COLORS: ParticleColor[] = ['sheen', 'shape-2', 'shape-3', 'shape-6'];

function readColors(element: Element) {
  const style = getComputedStyle(element);
  return Object.fromEntries(
    COLORS.map((name) => [name, style.getPropertyValue(`--color-${name}`).trim()]),
  ) as Record<ParticleColor, string>;
}

export function SeasonSwap() {
  const reducedMotion = useReducedMotion();
  const [season, setSeason] = useState<Season>(START);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const current = SEASONS.find((s) => s.id === season)!;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const scene = createScene(season, reducedMotion);
    let colors = readColors(canvas);
    let width = 0;
    let height = 0;
    const draw = () => {
      context.clearRect(0, 0, width, height);
      scene.draw(context, width, height, colors);
    };

    const resize = new ResizeObserver(() => {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    resize.observe(canvas);
    const theme = new MutationObserver(() => {
      colors = readColors(canvas);
      draw();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const tick = ({ delta }: FrameData) => {
      // A long gap, such as a hidden tab, would make the particles jump.
      const moving = scene.step(Math.min(delta, 50) / 1000);
      draw();
      if (!moving) cancelFrame(tick);
    };
    if (!reducedMotion) frame.update(tick, true);

    return () => {
      cancelFrame(tick);
      resize.disconnect();
      theme.disconnect();
    };
  }, [season, reducedMotion]);

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: SEASONS.length - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const wrapped = (next + SEASONS.length) % SEASONS.length;
    setSeason(SEASONS[wrapped]!.id);
    tabRefs.current[wrapped]?.focus();
  };

  return (
    <div className="season-swap">
      <div className="season-swap__tabs" role="tablist" aria-label="Season">
        {SEASONS.map((s, index) => (
          <button
            key={s.id}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            id={`${id}-${s.id}`}
            type="button"
            role="tab"
            className="season-swap__tab"
            aria-selected={s.id === season}
            aria-controls={`${id}-panel`}
            tabIndex={s.id === season ? 0 : -1}
            onClick={() => setSeason(s.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div
        id={`${id}-panel`}
        className="season-swap__scene"
        role="tabpanel"
        aria-labelledby={`${id}-${season}`}
        tabIndex={0}
      >
        <motion.img
          className="season-swap__photo"
          src={treeHouse}
          alt={`A tree and a small house on a green hill, while ${current.alt}`}
          draggable={false}
          initial={false}
          animate={{ filter: current.filter }}
          transition={reducedMotion ? { duration: 0 } : { duration: duration.slower, ease: easing.out }}
        />
        <canvas ref={canvasRef} className="season-swap__canvas" aria-hidden="true" />
      </div>
    </div>
  );
}
