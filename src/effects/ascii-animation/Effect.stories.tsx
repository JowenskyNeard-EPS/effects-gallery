import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { AsciiAnimation } from './Effect';

const meta = {
  title: 'Website effects/ASCII animation',
  component: AsciiAnimation,
  parameters: {
    effect: {
      description: 'A video is drawn again in text characters, one frame at a time.',
      appliesTo: ['Hero backgrounds', 'Developer sites'],
      needs: ['Canvas', 'Motion', 'A video'],
      notes:
        "Each frame is shrunk to 60 by 48 pixels, and each pixel becomes a character from light to full. The 5 second clip plays once with no sound, then stays on its last frame. The clip is Sky's walk along a creek.",
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof AsciiAnimation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
