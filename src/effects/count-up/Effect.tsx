import { animate } from 'motion/react';
import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

interface CountUpProps {
  value: number;
  label: string;
}

const format = (value: number) => Math.round(value).toLocaleString('en-US');

export function CountUp({ value, label }: CountUpProps) {
  const reducedMotion = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const finalText = format(value);

  useEffect(() => {
    if (reducedMotion) return;
    const controls = animate(0, value, {
      duration: duration.long,
      ease: easing.out,
      onUpdate: setCurrent,
    });
    return () => controls.stop();
  }, [value, reducedMotion]);

  return (
    <p className="count-up">
      <span className="visually-hidden">{finalText}</span>
      {/* The font is monospaced, so padding to the final length keeps the width fixed. */}
      <span className="count-up__number" aria-hidden="true">
        {format(reducedMotion ? value : current).padStart(finalText.length)}
      </span>
      <span className="count-up__label">{label}</span>
    </p>
  );
}
