import { colorsNamed } from 'culori';
import { palette } from '../tokens/tokens.source.ts';

const HEX = /#[0-9a-f]{3,8}\b/gi;
const COLOR_FUNCTION =
  /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|device-cmyk)\(/gi;
/** An inline image can hide any color, so effects draw with tokens instead. */
const INLINE_IMAGE = /url\(\s*['"]?data:/gi;
const SYSTEM_COLORS = [
  'AccentColor',
  'AccentColorText',
  'ActiveText',
  'ButtonBorder',
  'ButtonFace',
  'ButtonText',
  'Canvas',
  'CanvasText',
  'Field',
  'FieldText',
  'GrayText',
  'Highlight',
  'HighlightText',
  'LinkText',
  'Mark',
  'MarkText',
  'SelectedItem',
  'SelectedItemText',
  'VisitedText',
];

// The lookarounds stop "tan" from matching inside "tan-line" or "--tan".
const wordList = (words: string[]) =>
  new RegExp(`(?<![\\w-])(?:${words.join('|')})(?![\\w-])`, 'gi');
const COLOR_NAME = wordList([...Object.keys(colorsNamed), ...SYSTEM_COLORS]);
const PALETTE_NAME = new RegExp(`(?:${Object.keys(palette).join('|')})(?![\\w-])`, 'gi');

const stripComments = (code: string) =>
  code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const matches = (text: string, patterns: RegExp[]) =>
  patterns.flatMap((pattern) => text.match(pattern) ?? []);

/** Checks values only, so a selector such as `.tan` or `#fab` is not a finding. */
export function findRawValuesInCss(css: string): string[] {
  const declarations = stripComments(css).matchAll(/[\w-]+\s*:\s*([^;{}]+)(?=[;}])/g);
  return [...declarations].flatMap(([, value = '']) =>
    matches(value, [HEX, COLOR_FUNCTION, INLINE_IMAGE, COLOR_NAME, PALETTE_NAME]),
  );
}

/** Code may use color words in text, so only unmistakable color syntax counts. */
export function findRawValuesInCode(code: string): string[] {
  return matches(stripComments(code), [HEX, COLOR_FUNCTION]);
}
