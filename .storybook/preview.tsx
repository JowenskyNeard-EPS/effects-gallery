import '@fontsource/departure-mono/400.css';
import type { Preview } from '@storybook/react-vite';
import '../src/styles/global.css';
import { EffectDocsPage } from './EffectDocsPage';
import { EffectStage } from './EffectStage';
import './preview.css';
import { ThemedDocsContainer } from './ThemedDocsContainer';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    backgrounds: { disable: true },
    layout: 'fullscreen',
    docs: { container: ThemedDocsContainer, page: EffectDocsPage },
  },
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  loaders: [
    async () => {
      // A font that arrives after the first frame would resize the effect mid-play.
      await document.fonts.load("1em 'Departure Mono'");
      return {};
    },
  ],
  decorators: [
    (Story, { globals, parameters }) => (
      <EffectStage theme={globals.theme} reducedMotion={parameters.reducedMotion}>
        <Story />
      </EffectStage>
    ),
  ],
};

export default preview;
