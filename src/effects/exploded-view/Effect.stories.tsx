import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { ExplodedView } from './Effect';

const meta = {
  title: 'Website effects/Exploded view',
  component: ExplodedView,
  parameters: {
    effect: {
      description: 'Scrolling breaks a component into labeled parts, then puts it back together.',
      appliesTo: ['Product pages', 'Technical explainers'],
      needs: ['GSAP', 'Separate part images'],
      notes:
        'The parts are flat SVG tiles drawn at an angle, not 3D. The first half of the scroll takes the phone apart and shows the labels, and the second half puts it back. It scrolls by itself once, then stops as soon as you use the box. The still version shows the parts apart, with every label.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof ExplodedView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
