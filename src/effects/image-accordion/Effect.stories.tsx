import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { ImageAccordion } from './Effect';

const meta = {
  title: 'Website effects/Image accordion',
  component: ImageAccordion,
  parameters: {
    effect: {
      description: 'When you hover on a photo, it opens wide and the others become narrow.',
      appliesTo: ['Galleries', 'Category pickers'],
      needs: ['Motion', 'Photos', 'Keyboard focus support'],
      notes:
        'Each photo is a button, so Tab opens the next one and a tap opens it on a phone. The open photo stays open when the pointer leaves. The photos are by Sky.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof ImageAccordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
