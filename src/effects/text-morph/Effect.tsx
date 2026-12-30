import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { MainButton } from '../../lib/MainButton';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

interface TextMorphProps {
  words: string[];
}

/** Names each letter by its count, so the second "o" of a word finds the next second "o". */
function toLetters(word: string) {
  const seen = new Map<string, number>();
  return [...word].map((letter) => {
    const count = seen.get(letter) ?? 0;
    seen.set(letter, count + 1);
    return { letter, key: `${letter}${count}` };
  });
}

export function TextMorph({ words }: TextMorphProps) {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(reducedMotion ? 1 : 0);
  const word = words[step % words.length] ?? '';
  const letters = toLetters(word);
  const widest = Math.max(...words.map((item) => [...item].length));

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setTimeout(() => setStep((current) => current || 1), 700);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <div className="text-morph">
      <span className="visually-hidden" role="status">
        {word}
      </span>
      <span className="text-morph__word" style={{ width: `${widest}ch` }} aria-hidden="true">
        <AnimatePresence initial={false}>
          {letters.map(({ letter, key }, index) => {
            // Each letter is one "ch" wide, so its place is known without measuring.
            const x = `${index + (widest - letters.length) / 2}ch`;
            return (
              <motion.span
                key={key}
                className="text-morph__letter"
                initial={{ x, opacity: 0, filter: 'blur(8px)' }}
                animate={{ x, opacity: 1, filter: 'blur(0px)' }}
                exit={{
                  opacity: 0,
                  filter: 'blur(8px)',
                  transition: { duration: reducedMotion ? 0 : duration.base },
                }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        // New letters wait until the others have made room for them.
                        duration: duration.slow,
                        delay: duration.slow,
                        x: { duration: duration.slower, ease: easing['in-out'] },
                      }
                }
              >
                {letter}
              </motion.span>
            );
          })}
        </AnimatePresence>
      </span>
      <MainButton onClick={() => setStep(step + 1)}>
        Change the word
      </MainButton>
    </div>
  );
}
