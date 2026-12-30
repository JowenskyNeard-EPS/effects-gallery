import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { SkyTear } from './Effect';

const meta = {
  title: 'Website effects/Sky tear',
  component: SkyTear,
  parameters: {
    effect: {
      description: 'Your cursor tears the sky like paper and shows a painting behind it.',
      appliesTo: ['Art sites', 'Hero sections'],
      needs: ['Canvas', 'Motion', 'Two images'],
      notes:
        "The sky is a canvas over a photo. A mouse tears while it moves, a finger while it presses, and the arrow keys tear from the center when the sky has focus. Mend the sky starts over. Both pictures are Sky's photos, and the one behind stands in for a painting.",
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof SkyTear>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
