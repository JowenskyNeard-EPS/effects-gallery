import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

export function IconToSearchBar() {
  const reducedMotion = useReducedMotion();
  /** The demo opens the bar without taking focus. Only the user's own press moves focus. */
  const [view, setView] = useState<'closed' | 'demo' | 'open'>(reducedMotion ? 'demo' : 'closed');
  const open = view !== 'closed';
  const toggle = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const demoTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fieldId = useId();
  const barId = useId();

  useEffect(() => {
    if (reducedMotion) return;
    demoTimer.current = setTimeout(() => setView('demo'), 500);
    return () => clearTimeout(demoTimer.current);
  }, [reducedMotion]);

  useEffect(() => {
    // The closed field is inert and cannot take focus, so this waits for the open render.
    if (view === 'open') field.current?.focus();
  }, [view]);

  const openForUser = () => {
    // The demo must not undo what the user just chose.
    clearTimeout(demoTimer.current);
    setView('open');
  };
  const closeAndReturnFocus = () => {
    setView('closed');
    toggle.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) closeAndReturnFocus();
  };

  return (
    <form
      className="search-bar"
      data-open={open}
      data-still={reducedMotion}
      onKeyDown={onKeyDown}
      onSubmit={(event) => event.preventDefault()}
    >
      <button
        ref={toggle}
        className="search-bar__toggle"
        type="button"
        aria-label="Search"
        aria-expanded={open}
        aria-controls={barId}
        onClick={open ? closeAndReturnFocus : openForUser}
      >
        <svg className="search-bar__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M15.5 15.5 20 20" />
        </svg>
      </button>
      <div id={barId} className="search-bar__bar" inert={!open}>
        <label className="visually-hidden" htmlFor={fieldId}>
          Search the gallery
        </label>
        <input
          ref={field}
          id={fieldId}
          className="search-bar__field"
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search the gallery"
        />
        <button
          className="search-bar__close"
          type="button"
          aria-label="Close search"
          onClick={closeAndReturnFocus}
        >
          <svg className="search-bar__icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 7l10 10M17 7 7 17" />
          </svg>
        </button>
      </div>
    </form>
  );
}
