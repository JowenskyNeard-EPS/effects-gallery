import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { Parallax } from './Effect';

const meta = {
  title: 'Movement/Parallax',
  component: Parallax,
  parameters: {
    effect: {
      description: 'Near layers move faster than far layers. This gives depth.',
      appliesTo: ['Hero sections', 'Story pages', 'Landing pages'],
      needs: ['GSAP', 'A box or page that scrolls'],
      notes:
        'It scrolls by itself once, then stops as soon as you use the box. Scroll with a mouse, by touch, or with the arrow keys when the box has focus.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof Parallax>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
