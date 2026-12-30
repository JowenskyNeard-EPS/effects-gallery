import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { HalftoneHover } from './Effect';

const meta = {
  title: 'Website effects/Halftone hover',
  component: HalftoneHover,
  parameters: {
    effect: {
      description: 'Each dot is a particle. Your cursor pushes the dots away and they spring back.',
      appliesTo: ['Posters', 'Hero images'],
      needs: ['Canvas', 'Motion', 'A mouse for the full effect'],
      notes:
        'The print is a generated sun and ground, not a photo. The arrow keys move the push when the print has focus. Motion runs the frame loop, and each dot has its own spring.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof HalftoneHover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
