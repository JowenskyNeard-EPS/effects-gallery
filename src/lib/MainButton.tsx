import type { ReactNode } from 'react';
import './MainButton.css';

interface MainButtonProps {
  onClick: () => void;
  children: ReactNode;
}

/** The button that plays or changes an effect. */
export function MainButton({ onClick, children }: MainButtonProps) {
  return (
    <button type="button" className="main-button" onClick={onClick}>
      {children}
    </button>
  );
}
