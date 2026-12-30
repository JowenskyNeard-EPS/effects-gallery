import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { EdgeGlow } from './Effect';

const meta = {
  title: 'App and interface effects/Edge glow',
  component: EdgeGlow,
  parameters: {
    effect: {
      description: 'The edges of the screen glow while the app loads, as with Siri.',
      appliesTo: ['Assistants', 'Loading screens', 'Mobile apps'],
      needs: ['Motion'],
      notes:
        'The load here is a 3 second timer. In a real app, stop the glow when the data arrives. A status line tells screen readers when loading ends.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof EdgeGlow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
