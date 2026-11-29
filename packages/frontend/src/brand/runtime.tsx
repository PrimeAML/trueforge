import { useEffect, useState } from 'react';
import {
  BrandLogo,
  type BrandLogoConfig,
  type SlotOverrides,
  type ThemeConfig,
  type WelcomeScreenProps,
} from '@truefoundry/trueforge-ui';
import { productName } from './meta';
import { PrimeAmlSpinner } from './spinner';
import { brandTheme } from './theme';

let cachedThemeInput: ThemeConfig | undefined;
let cachedTheme: ThemeConfig | undefined;

/** Keep one merged theme for a given upstream object so ThemeProvider is not handed a new object each render. */
export function applyBrandTheme(theme: ThemeConfig): ThemeConfig {
  if (cachedThemeInput === theme && cachedTheme !== undefined) {
    return cachedTheme;
  }
  const brand = brandTheme.brand;
  cachedThemeInput = theme;
  cachedTheme = {
    ...theme,
    ...(brand === undefined ? {} : { brand }),
    tokens: { ...theme.tokens, ...brandTheme.tokens },
  };
  return cachedTheme;
}

let cachedOverridesInput: SlotOverrides | undefined;
let cachedOverrides: SlotOverrides | undefined;

/** Keep the wrapped welcome screen stable for a given upstream overrides object. */
export function applyBrandOverrides(overrides: SlotOverrides): SlotOverrides {
  if (cachedOverridesInput === overrides && cachedOverrides !== undefined) {
    return cachedOverrides;
  }
  const WelcomeScreen = overrides.WelcomeScreen;
  cachedOverridesInput = overrides;
  cachedOverrides = {
    ...overrides,
    BrandLogo: PrimeAmlBrandLogo,
    MessageIndicator: PrimeAmlMessageIndicator,
    ...(WelcomeScreen === undefined ? {} : { WelcomeScreen: BrandedWelcomeScreen(WelcomeScreen) }),
  };
  return cachedOverrides;
}

function PrimeAmlMessageIndicator({ label = 'Working...', className }: { label?: string; className?: string }) {
  return (
    <span role="status" className={['inline-flex items-center gap-1.5 text-sm text-text-secondary', className].filter(Boolean).join(' ')}>
      <PrimeAmlSpinner size={16} />
      <span>{label}</span>
    </span>
  );
}

function BrandedWelcomeScreen(WelcomeScreen: NonNullable<SlotOverrides['WelcomeScreen']>) {
  return function WelcomeWithWordmark(props: WelcomeScreenProps) {
    const icon = props.icon === undefined ? <BrandLogo variant="logo" className="primeaml-wordmark" /> : props.icon;
    return <WelcomeScreen {...props} icon={icon} />;
  };
}

function brandImageSrc(image: string | BrandLogoConfig | undefined, mode: 'light' | 'dark'): string | undefined {
  if (image === undefined) return undefined;
  if (typeof image === 'string') return image;
  const preferred = mode === 'dark' ? image.dark : image.light;
  return preferred ?? image.light ?? image.dark ?? image.src;
}

/** One mark and one wordmark for the active theme, so dark mode does not also paint the light logo. */
function PrimeAmlBrandLogo({
  className,
  variant = 'icon',
}: {
  className?: string;
  variant?: 'icon' | 'logo';
  linked?: boolean;
}) {
  const mode = useThemeRootMode();
  const brand = brandTheme.brand;
  const word = brandImageSrc(brand?.logo, mode) ?? brandImageSrc(brand?.icon, mode);
  const mark = brandImageSrc(brand?.icon, mode);
  if (variant === 'logo') {
    if (word === undefined) return <span className={className} />;
    return <img src={word} alt={productName} className={className} />;
  }
  return (
    <span className={['primeaml-brand', className].filter(Boolean).join(' ')} role="img" aria-label={productName}>
      {mark === undefined ? null : <img src={mark} alt="" className="primeaml-brand-mark" />}
      {word === undefined ? null : <img src={word} alt="" className="primeaml-brand-word" />}
    </span>
  );
}

function useThemeRootMode(): 'light' | 'dark' {
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  useEffect(() => {
    const root = document.querySelector('.aui-theme-root');
    if (root == null) return;
    const read = () => {
      setMode(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      observer.disconnect();
    };
  }, []);
  return mode;
}
