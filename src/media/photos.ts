import dancers from './dancers.webp';
import grassField from './grass-field.webp';
import runningDog from './running-dog.webp';
import treeArch from './tree-arch.webp';
import tvWall from './tv-wall.webp';
import willow from './willow.webp';

export interface Photo {
  src: string;
  /** Short name for a caption. */
  title: string;
  /** What the photo shows, for screen readers. */
  alt: string;
}

/** Sky's photos that more than one gallery effect shows. Credits are in CREDITS.md. */
export const PHOTOS: Photo[] = [
  { src: tvWall, title: 'Screens', alt: 'A wall of old TV sets, each showing an eye' },
  { src: grassField, title: 'Wind', alt: 'A person in a red scarf in a field of tall grass' },
  { src: dancers, title: 'Dance', alt: 'Two people dance on the grass in front of a white house' },
  { src: willow, title: 'Willow', alt: 'Two people stand under a large weeping willow' },
  { src: runningDog, title: 'Run', alt: 'A pale dog runs across the grass, blurred by speed' },
  { src: treeArch, title: 'Arch', alt: 'Trees frame a green hill and a white cloud' },
];
