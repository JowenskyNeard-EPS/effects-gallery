import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { GenieEffect } from './Effect';

const meta = {
  title: 'App and interface effects/Genie effect',
  component: GenieEffect,
  parameters: {
    effect: {
      description:
        'A card closes and is pulled into its button, as when you minimize a window on a Mac.',
      appliesTo: ['Desktop-style apps', 'Panels that minimize', 'Media players'],
      needs: ['Motion', 'A card of fixed size'],
      notes:
        'The moving picture is 16 thin copies of the card, so keep the card simple. The copies are hidden from screen readers.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof GenieEffect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
