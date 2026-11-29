import type { Plugin } from 'vite';
import { welcomeTitle } from './meta';

const runtimeImport = "import { applyBrandOverrides, applyBrandTheme } from './brand/runtime';\n";
const plainLogo = '<BrandLogo className="auth-screen-logo" />';
const wideLogo = '<BrandLogo variant="logo" className="auth-screen-logo" />';
const welcomeHeading = /<h1 className="auth-screen-title">[^<]*<\/h1>/;

/**
 * When Vite serves or builds the UI, rewrite upstream modules in memory.
 * The files on disk stay TrueForge's, so a pull does not have to merge PrimeAML into them.
 */
export function primeAmlBrandPlugin(): Plugin {
  return {
    name: 'primeaml-brand-overlay',
    enforce: 'pre',
    transform(code, id) {
      const file = sourcePath(id);
      if (file.endsWith('/packages/frontend/src/App.tsx')) {
        return changed(code, overlayApp(code));
      }
      if (file.endsWith('/packages/frontend/src/main.tsx')) {
        return changed(code, overlayMain(code));
      }
      if (file.endsWith('/packages/frontend/src/GetStartedScreen.tsx')) {
        return changed(code, overlayWelcome(code));
      }
      if (file.endsWith('/packages/frontend/src/AuthErrorScreen.tsx')) {
        return changed(code, overlayAuthLogo(code));
      }
      return null;
    },
  };
}

function sourcePath(id: string): string {
  const withoutQuery = id.split('?')[0];
  return (withoutQuery ?? id).replaceAll('\\', '/');
}

function changed(code: string, next: string): string | null {
  return next === code ? null : next;
}

function overlayApp(code: string): string {
  const withImport = code.includes("from './brand/runtime'") ? code : `${runtimeImport}${code}`;
  return withImport
    .replaceAll('theme={appTheme}', 'theme={applyBrandTheme(appTheme)}')
    .replaceAll('overrides={overrides}', 'overrides={applyBrandOverrides(overrides)}');
}

function overlayMain(code: string): string {
  if (code.includes("import './brand/theme.css'")) {
    return code;
  }
  const stylesheet = "import './index.css';";
  const brandImports = "import './brand/theme.css';\nimport './brand/document';";
  if (code.includes(stylesheet)) {
    return code.replace(stylesheet, `${stylesheet}\n${brandImports}`);
  }
  return `${brandImports}\n${code}`;
}

function overlayWelcome(code: string): string {
  const withLogo = overlayAuthLogo(code);
  return withLogo.replace(welcomeHeading, `<h1 className="auth-screen-title">${welcomeTitle}</h1>`);
}

function overlayAuthLogo(code: string): string {
  return code.includes(plainLogo) ? code.replaceAll(plainLogo, wideLogo) : code;
}
