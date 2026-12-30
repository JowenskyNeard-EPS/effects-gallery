import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { EyesThatFollowYou } from './Effect';

const meta = {
  title: 'Website effects/Eyes that follow you',
  component: EyesThatFollowYou,
  parameters: {
    effect: {
      description: 'Eyes on the page follow your cursor.',
      appliesTo: ['Mascots', 'Portfolios', 'Empty pages'],
      needs: ['Motion', 'A mouse for the full effect'],
      notes:
        'The eyes also look at what you reach with the Tab key. With reduced motion, they look straight ahead.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof EyesThatFollowYou>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
