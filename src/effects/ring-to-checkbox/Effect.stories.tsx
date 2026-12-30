import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { RingToCheckbox } from './Effect';

const meta = {
  title: 'App and interface effects/Ring to checkbox',
  component: RingToCheckbox,
  parameters: {
    effect: {
      description:
        'The loading ring closes, turns into a checkbox and draws its own checkmark.',
      appliesTo: ['Uploads', 'Saving', 'Forms'],
      needs: ['Motion'],
      notes:
        'It is a picture of a status, not a control. The text below it changes when the work is done, and screen readers announce that change.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof RingToCheckbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
