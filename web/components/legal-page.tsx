import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export function LegalPage({
  title,
  intro,
  effective = 'June 14, 2026',
  children,
}: {
  title: string;
  effective?: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="wrap flex-1 py-14 sm:py-20">
        <h1 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">{title}</h1>
        <p className="mt-3 text-soft">Effective {effective}</p>
        <div className="legal-body mt-10 max-w-[44rem]">
          {intro ? <div>{intro}</div> : null}
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
