import { Fragment, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ReducedMotionContext, useReducedMotion } from '../src/lib/useReducedMotion';

interface EffectStageProps {
  theme: string;
  /** Forces the still version. Leave undefined to follow the system setting. */
  reducedMotion?: boolean;
  children: ReactNode;
}

/**
 * Holding Enter on Replay clicks it many times per second. This gap keeps effects that
 * flash, such as Burst, at 3 flashes per second or fewer.
 */
const MIN_REPLAY_GAP_MS = 400;

/** Frames every story and gives it a Replay button. */
export function EffectStage({ theme, reducedMotion, children }: EffectStageProps) {
  const [run, setRun] = useState(0);
  const systemReducedMotion = useReducedMotion();
  const still = reducedMotion ?? systemReducedMotion;
  const lastStart = useRef(0);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    // A play on mount, or after reduced motion changes, counts toward the gap too.
    lastStart.current = performance.now();
  }, [still]);

  function replay(event: MouseEvent) {
    if (event.timeStamp - lastStart.current < MIN_REPLAY_GAP_MS) return;
    lastStart.current = event.timeStamp;
    setRun(run + 1);
  }

  return (
    <ReducedMotionContext value={reducedMotion}>
      <div className="stage">
        <div
          className="stage__canvas"
          // The effect's own buttons can start it too, so they count toward the same gap.
          onClickCapture={(event) => (lastStart.current = event.timeStamp)}
        >
          {/* A new key remounts the effect, so it starts again from its first frame. A
              change to reduced motion does this too, which stops an effect mid-play. */}
          <Fragment key={`${run}-${still}`}>{children}</Fragment>
        </div>
        <button className="stage__replay" type="button" onClick={replay}>
          Replay
        </button>
      </div>
    </ReducedMotionContext>
  );
}
