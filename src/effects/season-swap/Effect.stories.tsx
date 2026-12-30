import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { SeasonSwap } from './Effect';

const meta = {
  title: 'Website effects/Season swap',
  component: SeasonSwap,
  parameters: {
    effect: {
      description: 'Each tab changes the season: snow falls, leaves blow away or flowers bloom.',
      appliesTo: ['Travel sites', 'Seasonal campaigns'],
      needs: ['Canvas', 'Motion', 'A photo'],
      notes:
        "One photo plays all four seasons: a color filter changes its mood and a canvas draws the snow, leaves, flowers or summer light. Each season plays for about 4 seconds, then stops. The tabs use the arrow keys, Home and End. The photo is Sky's.",
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof SeasonSwap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
