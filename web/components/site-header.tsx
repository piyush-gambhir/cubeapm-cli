'use client';

import { ProductIcon } from '@/components/product-icon';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useSearchContext } from 'fumadocs-ui/contexts/search';

import { site } from '@/lib/site';

const iconButton =
  'grid size-10 place-items-center rounded-lg text-soft hover:bg-raised hover:text-ink';
const textLink = 'rounded-lg px-3 py-2 text-[0.9375rem] font-medium text-soft hover:text-ink';

export function SiteHeader() {
  const { setOpenSearch } = useSearchContext();

  return (
    <header className="site-header sticky top-0 z-40 bg-page">
      <div className="wrap flex h-16 items-center gap-1">
        <Link
          href="/"
          className="mr-auto flex items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.01em]"
        >
          <ProductIcon name="cubeapm" />
          {site.name}
        </Link>
        <nav aria-label="Main" className="flex items-center">
          <Link href="/docs" className={textLink}>
            Docs
          </Link>
          <Link href="/docs/agents" className={`${textLink} max-sm:hidden`}>
            For agents
          </Link>
          <a href={`https://github.com/${site.repo}`} className={textLink + ' github-link'}>
            <ProductIcon name="github" />
            GitHub
          </a>
        </nav>
        <button
          type="button"
          className={`${iconButton} -mr-2.5`}
          aria-label="Search the docs"
          onClick={() => setOpenSearch(true)}
        >
          <Search className="size-[1.125rem]" />
        </button>
      </div>
    </header>
  );
}
