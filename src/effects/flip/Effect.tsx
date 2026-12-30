import { motion } from 'motion/react';
import { useState } from 'react';
import { MainButton } from '../../lib/MainButton';
import { SceneArt } from '../../lib/SceneArt';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { duration, easing } from '../../tokens/generated/tokens';
import './Effect.css';

export function Flip() {
  const reducedMotion = useReducedMotion();
  // One turn at the start makes the card show its other side on mount. Counting turns,
  // not sides, makes the card always turn the same way.
  const [turns, setTurns] = useState(1);
  const showsBack = turns % 2 === 1;

  return (
    <div className="flip">
      <div className="flip__space">
        <motion.div
          className="flip__card"
          initial={reducedMotion ? false : { rotateY: 0 }}
          animate={{ rotateY: turns * 180 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : {
                  duration: duration.slower,
                  delay: turns === 1 ? duration.slow : 0,
                  ease: easing['in-out'],
                }
          }
        >
          <div className="flip__side" inert={showsBack}>
            <div className="flip__picture">
              <SceneArt variant="sun" />
            </div>
            <p className="flip__caption">Greetings from the coast</p>
          </div>
          <div className="flip__side flip__side--back" inert={!showsBack}>
            <p className="flip__message">
              The sun set at nine. We stayed to watch all of it. Come with us next time.
            </p>
            <span className="flip__stamp" aria-hidden="true">
              <SceneArt variant="hills" />
            </span>
          </div>
        </motion.div>
      </div>
      <p className="visually-hidden" aria-live="polite">
        The {showsBack ? 'back' : 'front'} of the card is showing.
      </p>
      <MainButton onClick={() => setTurns((n) => n + 1)}>
        Turn card over
      </MainButton>
    </div>
  );
}
