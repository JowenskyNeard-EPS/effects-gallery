import { motion } from 'motion/react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

const ACTIONS = [
  { label: 'Note', icon: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7' },
  { label: 'Photo', icon: 'M3 7h4l2-3h6l2 3h4v13H3zM12 9.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7' },
  { label: 'Voice', icon: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3' },
  { label: 'Place', icon: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 8v4M10 10h4' },
  { label: 'Link', icon: 'M9 15l6-6M11 6l2-2a5 5 0 0 1 7 7l-2 2M13 18l-2 2a5 5 0 0 1-7-7l2-2' },
];
const RADIUS_REM = 8;
const OPEN_DELAY = 0.09;
const CLOSE_DELAY = 0.05;

/** Spreads the buttons over a half circle, from left to right. */
function fanPosition(index: number) {
  const angle = Math.PI * (1 - index / (ACTIONS.length - 1));
  return { x: `${Math.cos(angle) * RADIUS_REM}rem`, y: `${-Math.sin(angle) * RADIUS_REM}rem` };
}

function Icon({ path }: { path: string }) {
  return (
    <svg className="stagger__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export function Stagger() {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(true);
  const menuButton = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const closeAndReturnFocus = () => {
    setOpen(false);
    menuButton.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) closeAndReturnFocus();
  };

  return (
    <div className="stagger" onKeyDown={onKeyDown}>
      <button
        ref={menuButton}
        className="stagger__menu"
        type="button"
        aria-label="Add"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
      >
        <motion.span
          className="stagger__plus"
          initial={reducedMotion ? false : { rotate: 0 }}
          animate={{ rotate: open ? 135 : 0 }}
          transition={reducedMotion ? { duration: 0 } : { type: 'spring', visualDuration: 0.4, bounce: 0.3 }}
        >
          <Icon path="M12 5v14M5 12h14" />
        </motion.span>
      </button>
      <ul id={listId} className="stagger__list" inert={!open}>
        {ACTIONS.map(({ label, icon }, index) => {
          // The last button out is the first one back, so the fan folds the way it opened.
          const delay = open ? index * OPEN_DELAY : (ACTIONS.length - 1 - index) * CLOSE_DELAY;
          const closed = { x: '0rem', y: '0rem', scale: 0.3, opacity: 0 };
          return (
            <motion.li
              key={label}
              className="stagger__item"
              initial={reducedMotion ? false : closed}
              animate={open ? { ...fanPosition(index), scale: 1, opacity: 1 } : closed}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', visualDuration: 0.4, bounce: open ? 0.35 : 0, delay }
              }
            >
              <button className="stagger__action" type="button" onClick={closeAndReturnFocus}>
                <Icon path={icon} />
                {label}
              </button>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
