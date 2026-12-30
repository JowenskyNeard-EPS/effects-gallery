import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { SpiralGallery } from './Effect';

const meta = {
  title: 'Website effects/Spiral gallery',
  component: SpiralGallery,
  parameters: {
    effect: {
      description: 'Projects orbit slowly around the headline, not in a grid.',
      appliesTo: ['Portfolios', 'Agency home pages'],
      needs: ['Motion', 'Project images', 'A pause control'],
      notes:
        'It moves a short way on mount and stops. Play starts a slow orbit that runs until you press Pause, so endless motion only happens when the reader asks for it. Photos low on the orbit are larger, and the headline always stays on top. The photos are by Sky.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof SpiralGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
