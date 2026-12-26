'use client';

import Link from 'next/link';
import { Moon, Search, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { Mark } from '@/components/mark';
import { site } from '@/lib/site';

const iconButton =
  'grid size-10 place-items-center rounded-lg text-soft hover:bg-raised hover:text-ink';
const textLink =
  'rounded-lg px-3 py-2 text-[0.9375rem] font-medium text-soft hover:text-ink';

export function SiteHeader() {
  const { setOpenSearch } = useSearchContext();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="site-header sticky top-0 z-40 border-b border-line bg-page">
      <div className="wrap flex h-[calc(4rem-1px)] items-center gap-1">
        <Link
          href="/"
          className="mr-auto flex items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.01em]"
        >
          <Mark />
          {site.name}
        </Link>
        <nav aria-label="Main" className="flex items-center">
          <Link href="/docs" className={textLink}>
            Docs
          </Link>
          <Link href="/docs/agents" className={`${textLink} max-sm:hidden`}>
            For agents
          </Link>
          <a href={`https://github.com/${site.repo}`} className={`${textLink} max-sm:hidden`}>
            GitHub
          </a>
        </nav>
        <button
          type="button"
          className={iconButton}
          aria-label="Search the docs"
          onClick={() => setOpenSearch(true)}
        >
          <Search className="size-[1.125rem]" />
        </button>
        <button
          type="button"
          className={`${iconButton} -mr-2.5`}
          aria-label="Switch between light and dark"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        >
          <Sun className="size-[1.125rem] dark:hidden" />
          <Moon className="hidden size-[1.125rem] dark:block" />
        </button>
      </div>
    </header>
  );
}
