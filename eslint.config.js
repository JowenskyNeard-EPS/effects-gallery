import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['storybook-static', 'src/tokens/generated', '!.storybook'] },
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
);
