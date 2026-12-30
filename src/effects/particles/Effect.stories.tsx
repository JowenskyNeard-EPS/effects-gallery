import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { Particles } from './Effect';

const meta = {
  title: 'Shapes and accents/Particles',
  component: Particles,
  parameters: {
    effect: {
      description: 'Many small elements move to make a texture or a shape.',
      appliesTo: ['Backgrounds', 'Success moments'],
      needs: ['Motion'],
      notes:
        'There are 80 dots, few enough for plain elements, so it needs no canvas. Each dot starts at its own time, and the scatter is the same on every run.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof Particles>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
