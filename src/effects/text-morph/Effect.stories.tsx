import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { TextMorph } from './Effect';

const meta = {
  title: 'App and interface effects/Text morph',
  component: TextMorph,
  args: { words: ['create', 'reaction', 'action'] },
  argTypes: { words: { control: false } },
  parameters: {
    effect: {
      description:
        'When a word changes, the letters in both words slide to their new positions. The new letters fade in.',
      appliesTo: ['Hero headlines', 'Buttons that change label', 'Status text'],
      needs: ['Motion', 'A monospaced font'],
      notes:
        'Every letter has the same width, so the effect never measures the page. Choose words that share letters, or most of the word only fades.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof TextMorph>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
