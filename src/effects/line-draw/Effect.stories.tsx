import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { LineDraw } from './Effect';

const meta = {
  title: 'Shapes and accents/Line draw',
  component: LineDraw,
  parameters: {
    effect: {
      description: 'A line or outline draws itself on the screen.',
      appliesTo: ['Icons', 'Illustrations', 'Signatures'],
      needs: ['Motion', 'SVG line art'],
      notes:
        'It works on strokes, not on filled shapes. Draw the main outline first and the details last.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof LineDraw>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
