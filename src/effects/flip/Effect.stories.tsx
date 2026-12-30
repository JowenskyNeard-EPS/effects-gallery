import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { Flip } from './Effect';

const meta = {
  title: 'Movement/Flip',
  component: Flip,
  parameters: {
    effect: {
      description: 'An element turns over to show its other side.',
      appliesTo: ['Cards', 'Flashcards', 'Product details'],
      needs: ['Motion'],
      notes:
        'The hidden side is off for the keyboard and for screen readers. Give people a button, because a card that turns only on hover does not work by touch.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof Flip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
