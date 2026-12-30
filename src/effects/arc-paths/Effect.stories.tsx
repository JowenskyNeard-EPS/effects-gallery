import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { ArcPaths } from './Effect';

const meta = {
  title: 'App and interface effects/Arc paths',
  component: ArcPaths,
  parameters: {
    effect: {
      description: 'Objects move in arcs, not in straight lines.',
      appliesTo: ['Task lists', 'Shopping carts', 'File moves'],
      needs: ['Motion'],
      notes:
        'Sideways speed stays even while the height slows down and speeds up, as with a thrown ball. The button changes direction.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof ArcPaths>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
