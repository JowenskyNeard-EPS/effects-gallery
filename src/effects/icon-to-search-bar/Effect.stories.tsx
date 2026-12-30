import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { IconToSearchBar } from './Effect';

const meta = {
  title: 'App and interface effects/Icon to search bar',
  component: IconToSearchBar,
  parameters: {
    effect: {
      description:
        'Tap the magnifying glass and it opens into a search bar.',
      appliesTo: ['Site headers', 'Phone layouts', 'Toolbars'],
      needs: ['CSS only'],
      notes:
        'The bar holds its full width when closed, so nothing around it moves. Focus goes to the field only after a press. Escape closes the bar and returns focus to the button.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof IconToSearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
