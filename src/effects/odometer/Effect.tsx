import { animate, motion, useMotionValue, useTransform, useVelocity } from 'motion/react';
import { useEffect } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

interface OdometerProps {
  value: number;
  label: string;
}

// The 0 at the end lets the strip jump back to the top without a visible cut.
const STRIP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const MAX_BLUR = 3;

interface WheelProps {
  digit: number;
  /** Full turns before the wheel stops. Wheels to the right turn more. */
  turns: number;
}

function Wheel({ digit, turns }: WheelProps) {
  const reducedMotion = useReducedMotion();
  const position = useMotionValue(reducedMotion ? digit : 0);
  const digitsPerSecond = useVelocity(position);
  const y = useTransform(position, (value) => `${(-(value % 10) * 100) / STRIP.length}%`);
  const filter = useTransform(
    digitsPerSecond,
    (speed) => `blur(${Math.min(MAX_BLUR, Math.abs(speed) / 6)}px)`,
  );

  useEffect(() => {
    if (reducedMotion) {
      position.jump(digit);
      return;
    }
    // Starting from the digit in view lets a new value roll on from the old one.
    const controls = animate(position, [position.get() % 10, turns * 10 + digit], {
      duration: 1.4 + turns * 0.4,
      ease: [0.3, 0.1, 0.2, 1],
    });
    return () => controls.stop();
  }, [digit, turns, reducedMotion, position]);

  return (
    <span className="odometer__wheel">
      <motion.span className="odometer__strip" style={{ y, filter }}>
        {STRIP.map((number, index) => (
          <span key={index}>{number}</span>
        ))}
      </motion.span>
    </span>
  );
}

export function Odometer({ value, label }: OdometerProps) {
  const text = Math.round(value).toLocaleString('en-US');
  const characters = [...text];

  return (
    <p className="odometer">
      <span className="visually-hidden">{text}</span>
      <span className="odometer__number" aria-hidden="true">
        {characters.map((character, index) => {
          // Counting from the right keeps each wheel in its place when the number grows.
          const place = characters.length - index;
          return /\d/.test(character) ? (
            <Wheel key={place} digit={Number(character)} turns={Math.min(index, 4)} />
          ) : (
            <span key={place}>{character}</span>
          );
        })}
      </span>
      <span className="odometer__label">{label}</span>
    </p>
  );
}
