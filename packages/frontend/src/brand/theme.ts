import type { ThemeConfig } from '@truefoundry/trueforge-ui';
import { apiPath } from '../publicPath';
import { productName } from './meta';

/** Logos and accents from AMS BackOffice (Metronic), not the marketing site. */
export const brandTheme: ThemeConfig = {
  brand: {
    mode: 'logo',
    name: productName,
    icon: {
      light: apiPath('/brand/mark.svg'),
      dark: apiPath('/brand/mark-dark.svg'),
    },
    logo: {
      light: apiPath('/brand/logo.svg'),
      dark: apiPath('/brand/logo-dark.svg'),
    },
  },
  tokens: {
    primaryButtonBg: '#1B84FF',
    primaryButtonHover: '#056EE9',
    primaryButtonText: '#FFFFFF',
    userMessageBg: '#E9F3FF',
    userMessageText: '#071437',
    focusRing: '#1B84FF',
    radius: '0.475rem',
    composerRadius: '1.15rem',
  },
};
