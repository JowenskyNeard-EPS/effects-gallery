import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { LiquidTransition } from './Effect';

const meta = {
  title: 'Transitions/Liquid transition',
  component: LiquidTransition,
  parameters: {
    effect: {
      description: 'A fluid shape flows across the screen and shows the next scene.',
      appliesTo: ['Page changes', 'Section breaks'],
      needs: ['Motion', 'SVG'],
      notes:
        'The liquid is an SVG path whose waves change as it rises, so it needs no WebGL. The scene changes while the liquid covers it.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof LiquidTransition>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
