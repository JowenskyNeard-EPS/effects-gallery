import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { ZoomIntoTheScreen } from './Effect';

const meta = {
  title: 'Website effects/Zoom into the screen',
  component: ZoomIntoTheScreen,
  parameters: {
    effect: {
      description: 'Click the screen and you fly in until it becomes the full site.',
      appliesTo: ['Portfolios', 'Product intros'],
      needs: ['Motion', 'A device image'],
      notes:
        "The laptop is drawn in CSS, and its screen has the same shape as the frame, so at full size the site fills it. On mount it flies in and back out once, and any use of the effect stops that. Back to the desk returns. Focus moves with your own choice only, never with the demo. The photo on the site is Sky's.",
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof ZoomIntoTheScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
