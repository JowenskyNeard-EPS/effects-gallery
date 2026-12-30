import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { Overshoot } from './Effect';

const meta = {
  title: 'Movement/Overshoot',
  component: Overshoot,
  parameters: {
    effect: {
      description: 'An element goes past its final position, then settles back.',
      appliesTo: ['Panels', 'Switches', 'Drag and drop'],
      needs: ['Motion'],
      notes:
        'The dashed outline shows the final position. Less damping makes the block go further past it.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof Overshoot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
