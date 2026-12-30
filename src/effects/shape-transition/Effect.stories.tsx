import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { ShapeTransition } from './Effect';

const meta = {
  title: 'Transitions/Shape transition',
  component: ShapeTransition,
  parameters: {
    effect: {
      description: 'One or more shapes move across the screen to change the scene.',
      appliesTo: ['Page changes', 'Slide shows', 'Video titles'],
      needs: ['Motion'],
      notes:
        'The scene changes while the shapes cover it, so the two scenes never show together. Use it for large changes only, because it hides everything for a moment.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof ShapeTransition>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
