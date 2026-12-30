import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { Stagger } from './Effect';

const meta = {
  title: 'App and interface effects/Stagger',
  component: Stagger,
  parameters: {
    effect: {
      description:
        'Buttons fan out one after another, not all at the same time.',
      appliesTo: ['Quick action menus', 'Toolbars', 'Lists that open'],
      needs: ['Motion'],
      notes:
        'Keep the delay between buttons short, because people wait for the last one. Escape closes the menu and returns focus to its button.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof Stagger>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
