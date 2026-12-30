import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { Glitch } from './Effect';

const meta = {
  title: 'Shapes and accents/Glitch',
  component: Glitch,
  parameters: {
    effect: {
      description: 'The image breaks and shifts as a digital error does.',
      appliesTo: ['Game sites', 'Music pages', 'Error pages'],
      needs: ['A timer, no animation library'],
      notes:
        'The image changes less than 3 times per second and ends clean. Faster flashing can cause seizures, so do not shorten the steps.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof Glitch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
