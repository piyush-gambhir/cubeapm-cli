import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import type { Viewport } from 'next';
import { DocsProvider } from '@/components/provider';
import { themeColor } from '@/lib/theme-color';
import { baseOptions } from '@/lib/layout.shared';

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: themeColor.light },
    { media: '(prefers-color-scheme: dark)', color: themeColor.dark },
  ],
};

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <DocsProvider>
      <DocsLayout tree={source.getPageTree()} {...baseOptions()}>
        {children}
      </DocsLayout>
    </DocsProvider>
  );
}
