import { create } from 'storybook/theming/create';
import { scales, themeColors } from '../src/tokens/generated/tokens';

/** Storybook's own UI cannot read our CSS variables, so it gets the sRGB copies. */
function buildTheme(base: 'light' | 'dark') {
  const color = themeColors[base];
  return create({
    base,
    brandTitle: 'Effects Gallery',
    fontBase: scales.font.body,
    fontCode: scales.font.display,
    colorPrimary: color.accent,
    colorSecondary: color.accent,
    appBg: color.surface,
    appContentBg: color.bg,
    appPreviewBg: color.bg,
    appBorderColor: color.border,
    textColor: color.text,
    textMutedColor: color['text-muted'],
    barBg: color.bg,
    barTextColor: color['text-muted'],
    barSelectedColor: color.accent,
  });
}

export const storybookThemes = { light: buildTheme('light'), dark: buildTheme('dark') };
