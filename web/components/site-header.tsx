'use client';

import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { GithubIcon } from '@/components/github-icon';
import { ProductIcon } from '@/components/product-icon';
import { site } from '@/lib/site';
import { fieldColor, themeColor } from '@/lib/theme-color';
import { cn } from '@/lib/utils';

const link =
  'flex h-11 items-center gap-2 rounded-lg px-3 text-[0.9375rem] font-medium text-soft hover:bg-raised hover:text-ink';

export function SiteHeader({
  overField = false,
}: {
  /** Wear the hero's colour until the hero has scrolled away. */
  overField?: boolean;
}) {
  const { setOpenSearch } = useSearchContext();
  const [onField, setOnField] = useState(overField);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const end = overField && document.querySelector('[data-field-end]');
    if (!end) return;
    const check = () => setOnField(end.getBoundingClientRect().top > (bar.current?.offsetHeight ?? 0));
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [overField]);

  // The browser's own bar goes with ours.
  useEffect(() => {
    if (!overField) return;
    for (const meta of document.querySelectorAll('meta[name="theme-color"]'))
      meta.setAttribute('content', onField ? fieldColor : themeColor.dark);
  }, [overField, onField]);

  return (
    <header
      ref={bar}
      className={cn('site-header sticky top-0 z-40 bg-page text-ink', onField && 'on-field')}
    >
      <div className="wrap flex h-16 items-center">
        <Link href="/" className="mr-auto flex h-11 min-w-0 items-center gap-2 font-semibold">
          <ProductIcon name={site.logo} />
          <span className="text-[1.0625rem] leading-tight tracking-[-0.01em] max-[24rem]:text-[0.9375rem]">{site.name}</span>
        </Link>
        <nav aria-label="Main" className="flex items-center">
          <Link href="/docs" className={link}>
            Docs
          </Link>
          <Link href="/docs/agents" className={`${link} max-sm:hidden`}>
            For agents
          </Link>
          <a href={`https://github.com/${site.repo}`} className={`${link} max-sm:hidden`}>
            <GithubIcon />
            GitHub
          </a>
        </nav>
        <button
          type="button"
          aria-label="Search the docs"
          onClick={() => setOpenSearch(true)}
          className="-mr-3 grid size-11 shrink-0 place-items-center rounded-lg text-soft hover:bg-raised hover:text-ink"
        >
          <Search className="size-[1.125rem]" />
        </button>
      </div>
    </header>
  );
}
