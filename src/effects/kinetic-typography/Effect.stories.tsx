import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { KineticTypography } from './Effect';

const meta = {
  title: 'Text and numbers/Kinetic typography',
  component: KineticTypography,
  parameters: {
    effect: {
      description: 'Words move, change size or turn to give emphasis.',
      appliesTo: ['Hero headlines', 'Video titles', 'Launch pages'],
      needs: ['Motion'],
      notes:
        'Screen readers get the full sentence at once. Move only the words that matter, and keep the sentence short.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof KineticTypography>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
