import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { Burst } from './Effect';

const meta = {
  title: 'Shapes and accents/Burst',
  component: Burst,
  parameters: {
    effect: {
      description: 'Lines or pieces shoot out from one point.',
      appliesTo: ['Favorite buttons', 'Success messages', 'Rewards'],
      needs: ['Motion'],
      notes:
        'It plays once by itself, then each time you turn the star on. Fast clicks still change the star, but bursts stay at least 0.4 seconds apart.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof Burst>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
