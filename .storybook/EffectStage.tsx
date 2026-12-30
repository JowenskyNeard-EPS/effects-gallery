import { Fragment, useLayoutEffect, useState, type ReactNode } from 'react';
import { ReducedMotionContext } from '../src/lib/useReducedMotion';

interface EffectStageProps {
  theme: string;
  /** Forces the still version. Leave undefined to follow the system setting. */
  reducedMotion?: boolean;
  children: ReactNode;
}

/** Frames every story and gives it a Replay button. */
export function EffectStage({ theme, reducedMotion, children }: EffectStageProps) {
  const [run, setRun] = useState(0);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <ReducedMotionContext value={reducedMotion}>
      <div className="stage">
        <div className="stage__canvas">
          {/* A new key remounts the effect, so it starts again from its first frame. */}
          <Fragment key={run}>{children}</Fragment>
        </div>
        <button className="stage__replay" type="button" onClick={() => setRun(run + 1)}>
          Replay
        </button>
      </div>
    </ReducedMotionContext>
  );
}
