import { formatHex, formatHex8, parse, wcagContrast } from 'culori';
import { colors, palette, type ColorName } from '../tokens/tokens.source.ts';

export type Theme = 'light' | 'dark';

const alphaOf = (name: ColorName): number | undefined => {
  const pair = colors[name];
  return 'alpha' in pair ? pair.alpha : undefined;
};

export function toOklch(name: ColorName, theme: Theme): string {
  const solid = palette[colors[name][theme]];
  const alpha = alphaOf(name);
  return alpha === undefined ? solid : solid.replace(')', ` / ${alpha})`);
}

export function toHex(name: ColorName, theme: Theme): string {
  const color = parse(toOklch(name, theme));
  if (!color) throw new Error(`Cannot parse color "${name}" in the ${theme} theme`);
  return alphaOf(name) === undefined ? formatHex(color) : formatHex8(color);
}

export function contrast(fg: ColorName, bg: ColorName, theme: Theme): number {
  // A see-through color has no contrast of its own: it depends on what is behind it.
  for (const name of [fg, bg]) {
    if (alphaOf(name) !== undefined) {
      throw new Error(`"${name}" is see-through, so it cannot be in a contrast pair`);
    }
  }
  return wcagContrast(toHex(fg, theme), toHex(bg, theme));
}
