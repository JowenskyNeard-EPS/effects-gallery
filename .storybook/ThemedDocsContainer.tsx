import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';
import { storybookThemes } from './theme';

type ThemeName = keyof typeof storybookThemes;
type GlobalsEvent = { globals: { theme?: ThemeName } };

function readTheme(): ThemeName {
  const channel = addons.getChannel();
  const [event] = (channel.last(GLOBALS_UPDATED) ?? channel.last(SET_GLOBALS) ?? []) as [
    GlobalsEvent?,
  ];
  return event?.globals.theme ?? 'light';
}

/**
 * Decorators only run on stories, so a page without stories would ignore the theme
 * switch. This container listens for the switch itself.
 */
export function ThemedDocsContainer(props: PropsWithChildren<DocsContainerProps>) {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const channel = addons.getChannel();
    const update = ({ globals }: GlobalsEvent) => setTheme(globals.theme ?? 'light');
    channel.on(GLOBALS_UPDATED, update);
    return () => channel.off(GLOBALS_UPDATED, update);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return <DocsContainer {...props} theme={storybookThemes[theme]} />;
}
