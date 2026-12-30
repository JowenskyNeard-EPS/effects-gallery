import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { Typewriter } from './Effect';

const meta = {
  title: 'Text and numbers/Typewriter',
  component: Typewriter,
  args: { text: 'Good motion explains what just changed.', charactersPerSecond: 18 },
  argTypes: {
    text: { control: 'text' },
    charactersPerSecond: { control: { type: 'range', min: 10, max: 40, step: 1 } },
  },
  parameters: {
    effect: {
      description: 'Text appears one character at a time.',
      appliesTo: ['Hero headlines', 'Chat replies', 'Code demos'],
      needs: ['Motion'],
      notes:
        'The full text holds its space from the start and screen readers get it at once. Keep it to a sentence or two, because people read faster than it types.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof Typewriter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
