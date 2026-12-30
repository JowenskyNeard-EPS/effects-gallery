import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { PopIn } from './Effect';

const meta = {
  title: 'Movement/Pop in',
  component: PopIn,
  parameters: {
    effect: {
      description: 'An element appears quickly and grows to its full size.',
      appliesTo: ['Icons', 'Badges', 'Menus and tooltips'],
      needs: ['Motion'],
      notes:
        'The elements hold their space from the start, so nothing around them moves. Keep the wait between elements short.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof PopIn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
