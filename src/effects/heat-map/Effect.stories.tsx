import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { HeatMap } from './Effect';

const meta = {
  title: 'Website effects/Heat map',
  component: HeatMap,
  parameters: {
    effect: {
      description: 'Dots heat up where you hover, as in a thermal camera.',
      appliesTo: ['Hero backgrounds', 'Data stories'],
      needs: ['Canvas', 'Motion', 'A mouse for the full effect'],
      notes:
        'The arrow keys move the heat when the dots have focus. The dots cool in about two seconds after you stop. Motion runs the frame loop. The canvas reads its colors from the tokens and redraws when the theme changes.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof HeatMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
