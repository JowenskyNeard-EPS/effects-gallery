import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { CountUp } from './Effect';

const meta = {
  title: 'Text and numbers/Count up',
  component: CountUp,
  args: { value: 12480, label: 'frames drawn' },
  argTypes: { value: { control: 'number' }, label: { control: 'text' } },
  parameters: {
    effect: {
      description: 'A number increases until it gets to its final value.',
      appliesTo: ['Dashboards', 'Landing pages', 'Results screens'],
      needs: ['Motion'],
      notes:
        'Screen readers get the final value at once. Use it for one or two key numbers, not for every number on a page.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof CountUp>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
