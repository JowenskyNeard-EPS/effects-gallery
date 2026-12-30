import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { BeforeAndAfterHero } from './Effect';

const meta = {
  title: 'Website effects/Before and after hero',
  component: BeforeAndAfterHero,
  parameters: {
    effect: {
      description: 'You drag a divider across the hero to see a completely different hero.',
      appliesTo: ['Landing pages', 'Redesign stories'],
      needs: ['Motion', 'Keyboard control for the divider'],
      notes:
        'The divider is a slider. Select it, then use the arrow keys, Page Up, Page Down, Home and End. A drag up or down on a phone still scrolls the page. With reduced motion, the divider jumps to where you move it.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof BeforeAndAfterHero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
