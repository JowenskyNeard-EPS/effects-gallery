import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { SquashAndStretch } from './Effect';

const meta = {
  title: 'App and interface effects/Squash and stretch',
  component: SquashAndStretch,
  parameters: {
    effect: {
      description:
        'An object flattens and extends to move as a real object does. It is one of Disney’s 12 principles of animation.',
      appliesTo: ['Mascots', 'Game objects', 'Success moments'],
      needs: ['Motion'],
      notes:
        'The ball gets wider when it gets flatter, so its size seems to stay the same. Use small amounts for interface parts and larger amounts for characters.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof SquashAndStretch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
