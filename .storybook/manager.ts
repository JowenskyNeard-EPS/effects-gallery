import { addons } from 'storybook/manager-api';
import { storybookThemes } from './theme';

addons.setConfig({ theme: storybookThemes.light });
