import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EffectInfo } from '../../lib/effectInfo';
import { VenomButton } from './Effect';

const meta = {
  title: 'Website effects/Venom button',
  component: VenomButton,
  parameters: {
    effect: {
      description: 'The button grows tendrils that grab your cursor.',
      appliesTo: ['Campaign pages', 'Main buttons'],
      needs: ['SVG', 'Motion', 'A mouse for the full effect'],
      notes:
        'Only the tendrils that face the cursor reach for it. With the keyboard, the tendrils reach out on all sides while the button has focus. A blur filter joins the tendrils and the button into one body.',
    } satisfies EffectInfo,
  },
} satisfies Meta<typeof VenomButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReducedMotion: Story = { parameters: { reducedMotion: true } };
