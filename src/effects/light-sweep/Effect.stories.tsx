import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { LightSweep } from './Effect';

const meta = {
  title: 'Shapes and accents/Light sweep',
  component: LightSweep,
  args: { children: 'Start creating' },
  argTypes: { children: { control: 'text' } },
  parameters: {
    effect: {
      description: 'A band of light moves across an element.',
      appliesTo: ['Main buttons', 'Cards', 'Badges'],
      needs: ['Motion'],
      notes:
        'It runs once. A sweep that repeats pulls attention away from the rest of the page.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof LightSweep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
