import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { MotionTrail } from './Effect';

const meta = {
  title: 'Movement/Motion trail',
  component: MotionTrail,
  parameters: {
    effect: {
      description: 'A moving element leaves faded copies behind it.',
      appliesTo: ['Cursors', 'Loaders', 'Drag feedback'],
      needs: ['Motion'],
      notes:
        'Each copy follows the same path a little later. When the dot stops, the copies catch up and hide behind it. The still version shows the copies along the last move.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof MotionTrail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
