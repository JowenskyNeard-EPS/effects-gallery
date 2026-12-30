import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/docs/*.mdx', '../src/effects/*/Effect.stories.tsx'],
  addons: ['@storybook/addon-docs'],
  storySorts: [
    {
      order: [
        'Welcome',
        'Tokens',
        'Motion rules',
        'How to add an effect',
        'Roadmap',
        'Transitions',
        'Text and numbers',
        'Movement',
        'Shapes and accents',
        'App and interface effects',
        'Website effects',
      ],
    },
  ],
  core: { disableTelemetry: true },
};

export default config;
