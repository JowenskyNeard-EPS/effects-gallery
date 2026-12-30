import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { LiquidMotion } from './Effect';

const meta = {
  title: 'Movement/Liquid motion',
  component: LiquidMotion,
  parameters: {
    effect: {
      description: 'Elements stretch and flow as a fluid does.',
      appliesTo: ['Menus', 'Tab indicators', 'Blobs'],
      needs: ['Motion', 'SVG filter'],
      notes:
        'Three shapes move with different springs, and an SVG filter joins them into one, so the line stretches and pulls back. Text stays outside the filter so it stays sharp.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof LiquidMotion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
