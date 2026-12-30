import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { IconSwap } from './Effect';

const meta = {
  title: 'App and interface effects/Icon swap',
  component: IconSwap,
  parameters: {
    effect: {
      description:
        'One icon blurs into the next icon during the change.',
      appliesTo: ['Play and pause', 'Copy buttons', 'Theme switches'],
      needs: ['Motion'],
      notes:
        'The name of the button changes with the icon, so screen readers always hear what the next press does.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof IconSwap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
