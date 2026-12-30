import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { MaskTransition } from './Effect';

const meta = {
  title: 'Transitions/Mask transition',
  component: MaskTransition,
  parameters: {
    effect: {
      description: 'A shape or object shows the next scene through its area.',
      appliesTo: ['Scene changes', 'Galleries', 'Story pages'],
      needs: ['Motion'],
      notes:
        'Each change uses a different shape. The shape waits for a moment at a small size, so people can see what it is.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof MaskTransition>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
