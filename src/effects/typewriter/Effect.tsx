import { animate } from 'motion/react';
import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

interface TypewriterProps {
  text: string;
  charactersPerSecond?: number;
}

export function Typewriter({ text, charactersPerSecond = 18 }: TypewriterProps) {
  const reducedMotion = useReducedMotion();
  const [typed, setTyped] = useState(0);
  // Spreading keeps characters such as emoji whole. text.slice() can cut them in half.
  const characters = [...text];
  const total = characters.length;
  const count = reducedMotion ? total : Math.min(typed, total);

  useEffect(() => {
    if (reducedMotion) return;
    const controls = animate(0, total, {
      duration: total / charactersPerSecond,
      ease: 'linear',
      onUpdate: (value) => setTyped(Math.floor(value)),
    });
    return () => controls.stop();
  }, [total, charactersPerSecond, reducedMotion]);

  return (
    <p className="typewriter">
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        <span className={count < total ? 'typewriter__typed' : undefined}>
          {characters.slice(0, count).join('')}
        </span>
        {/* The rest is laid out but not visible, so lines never re-wrap. */}
        <span className="typewriter__rest">{characters.slice(count).join('')}</span>
      </span>
    </p>
  );
}
