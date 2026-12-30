import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { ShapeMorph } from './Effect';

const meta = {
  title: 'Shapes and accents/Shape morph',
  component: ShapeMorph,
  parameters: {
    effect: {
      description: 'One shape changes smoothly into a different shape.',
      appliesTo: ['Logos', 'Icons', 'Hero art'],
      needs: ['Motion'],
      notes:
        'Every shape has the same number of points, so each point has a place to go. With reduced motion, only the last shape shows.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof ShapeMorph>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
