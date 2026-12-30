import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { ZoomThrough } from './Effect';

const meta = {
  title: 'Transitions/Zoom through',
  component: ZoomThrough,
  parameters: {
    effect: {
      description: 'The camera moves into one scene and comes out in the next scene.',
      appliesTo: ['Page changes', 'Product tours'],
      needs: ['Motion', 'Layered scenes'],
      notes:
        'The next scene starts as a small window in the middle, so people see where they are going. It uses Motion, not GSAP, because it is not tied to scroll.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof ZoomThrough>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
