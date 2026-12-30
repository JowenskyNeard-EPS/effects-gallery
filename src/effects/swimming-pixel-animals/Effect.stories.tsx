import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { SwimmingPixelAnimals } from './Effect';

const meta = {
  title: 'Website effects/Swimming pixel animals',
  component: SwimmingPixelAnimals,
  parameters: {
    effect: {
      description: 'Small pixel animals swim behind the page.',
      appliesTo: ['Playful sites', 'Empty states'],
      needs: ['Motion', 'Pixel art'],
      notes:
        'The animals are drawn from letter grids as SVG, so they need no image files or canvas. They swim for under 5 seconds and then rest, so they do not pull the eye away from the page. The button sends them somewhere else.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof SwimmingPixelAnimals>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
