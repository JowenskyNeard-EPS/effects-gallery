import './SceneArt.css';

interface SceneArtProps {
  variant: 'sun' | 'hills' | 'grid';
}

/** Generated art that stands in for a photo. It fills its parent, which needs a size. */
export function SceneArt({ variant }: SceneArtProps) {
  return <span className={`scene-art scene-art--${variant}`} aria-hidden="true" />;
}
