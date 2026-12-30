import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { Odometer } from './Effect';

const meta = {
  title: 'App and interface effects/Odometer',
  component: Odometer,
  args: { value: 48217, label: 'miles on the road' },
  argTypes: {
    value: { control: { type: 'number', min: 0, step: 1 } },
    label: { control: 'text' },
  },
  parameters: {
    effect: {
      description:
        'Digits roll up one number at a time and blur as they move.',
      appliesTo: ['Dashboards', 'Results screens', 'Live totals'],
      needs: ['Motion', 'A monospaced font'],
      notes:
        'Screen readers get the final value at once. The blur follows the speed of each digit, so it clears as the digit stops.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof Odometer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
