import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { ImpactShake } from './Effect';

const meta = {
  title: 'Movement/Impact shake',
  component: ImpactShake,
  parameters: {
    effect: {
      description: 'The screen or element shakes to show a hit.',
      appliesTo: ['Games', 'Error messages', 'Video titles'],
      needs: ['Motion'],
      notes:
        'It shakes once, by a few pixels, for half a second. Nothing flashes. Do not use it often, because strong or repeated shaking can make people feel sick.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof ImpactShake>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
