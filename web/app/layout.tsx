import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/jetbrains-mono';
import type { CSSProperties } from 'react';
import { homeSocialImage } from '@/lib/metadata';
import { site } from '@/lib/site';
import { siteUrl } from '@/lib/shared';
import { themeColor } from '@/lib/theme-color';
import './global.css';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: site.name,
  title: {
    default: `${site.name}: ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.metadata.description,
  authors: [{ name: 'Piyush Gambhir', url: 'https://github.com/piyush-gambhir' }],
  creator: 'Piyush Gambhir',
  publisher: 'Piyush Gambhir',
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: [{ url: `${basePath}/favicon.svg`, type: 'image/svg+xml' }],
    apple: [{ url: `${basePath}/apple-icon.png`, sizes: '180x180' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: site.name,
    title: `${site.name}: ${site.tagline}`,
    description: site.metadata.openGraph,
    images: [homeSocialImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name}: ${site.tagline}`,
    description: site.metadata.twitter,
    images: [homeSocialImage],
  },
};

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: themeColor.dark,
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      // Every page arrives dark. Only the docs may switch, before the first paint.
      className="dark"
      style={{ '--site-accent': site.accent, '--site-highlight': site.highlight } as CSSProperties}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        {children}
      </body>
    </html>
  );
}
