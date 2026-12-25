import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Page not found',
  description: `The requested ${site.name} page could not be found.`,
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="wrap flex flex-1 flex-col justify-center py-24">
        <h1 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-4 max-w-[34rem] text-lg text-soft">
          This address doesn’t match any page. Try the{' '}
          <Link href="/docs" className="text-link">
            docs
          </Link>{' '}
          or go back to the{' '}
          <Link href="/" className="text-link">
            home page
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
