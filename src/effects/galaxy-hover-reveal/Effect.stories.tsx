import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { GalaxyHoverReveal } from './Effect';

const meta = {
  title: 'Website effects/Galaxy hover reveal',
  component: GalaxyHoverReveal,
  parameters: {
    effect: {
      description: 'A lens follows your cursor and shows a galaxy inside the head of a statue.',
      appliesTo: ['Art sites', 'Campaign pages'],
      needs: ['Motion', 'Canvas', 'A photo', 'A mouse for the full effect'],
      notes:
        "The statue photo is Sky's. The galaxy is drawn on a canvas, over a darkened copy of the same photo, and only shows inside the head. The arrow keys move the lens when the statue has focus. On mount the lens moves up to the head once.",
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof GalaxyHoverReveal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
