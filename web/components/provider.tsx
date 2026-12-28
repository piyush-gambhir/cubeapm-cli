'use client';

import { useTheme } from 'next-themes';
import { usePathname } from 'next/navigation';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { type ReactNode, useLayoutEffect } from 'react';
import SearchDialog from '@/components/search';
import { themeColor } from '@/lib/theme-color';

type Theme = keyof typeof themeColor;

/**
 * Home, legal and 404 pages are always dark, which is how the HTML arrives. Theme handling is
 * off here, so nothing reads or changes the choice a visitor made for the docs.
 */
export function SiteProvider({ children }: { children: ReactNode }) {
  return (
    <RootProvider theme={{ enabled: false }} search={{ SearchDialog }}>
      <Paint theme="dark" />
      {children}
    </RootProvider>
  );
}

/** The docs come in light and dark. Only the toggle switches them, never a stray key press. */
export function DocsProvider({ children }: { children: ReactNode }) {
  return (
    <RootProvider theme={{ hotKey: false }} search={{ SearchDialog }}>
      <PaintChosen />
      {children}
    </RootProvider>
  );
}

function PaintChosen() {
  const { resolvedTheme } = useTheme();
  return resolvedTheme ? <Paint theme={resolvedTheme as Theme} /> : null;
}

/** Sets the page's theme before the browser paints, so moving between the two never flashes. */
function Paint({ theme }: { theme: Theme }) {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const { classList, style } = document.documentElement;
    classList.remove('light', 'dark');
    classList.add(theme);
    style.colorScheme = theme;
    for (const meta of document.querySelectorAll('meta[name="theme-color"]'))
      meta.setAttribute('content', themeColor[theme]);
  }, [theme, pathname]);

  return null;
}
