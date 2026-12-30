import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { AsciiReveal } from './Effect';

const meta = {
  title: 'Website effects/ASCII reveal',
  component: AsciiReveal,
  parameters: {
    effect: {
      description: 'The background is very small text that comes into focus only around your cursor.',
      appliesTo: ['Hero backgrounds', 'Developer sites', 'Portfolios'],
      needs: ['Motion', 'A mouse for the full effect'],
      notes:
        'You can also Tab to the background and use the arrow keys. Screen readers skip the small text. Keep real content on a solid panel so it stays easy to read.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof AsciiReveal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
