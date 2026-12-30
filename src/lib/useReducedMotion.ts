import { createContext, useContext, useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/** Lets a story show the still version without changing the system setting. */
export const ReducedMotionContext = createContext<boolean | undefined>(undefined);

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const getSnapshot = () => window.matchMedia(QUERY).matches;

/** True when the effect must show a still frame instead of moving. */
export function useReducedMotion(): boolean {
  const system = useSyncExternalStore(subscribe, getSnapshot);
  return useContext(ReducedMotionContext) ?? system;
}
