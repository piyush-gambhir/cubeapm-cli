'use client';

import { useState } from 'react';
import { Output } from '@/components/output';
import { cn } from '@/lib/utils';
import demo from '@/lib/demo.json';

const formats = [
  { key: 'table', name: 'Table', flag: '' },
  { key: 'json', name: 'JSON', flag: '-o json' },
  { key: 'yaml', name: 'YAML', flag: '-o yaml' },
] as const;

const tallest = Math.max(
  ...formats.map(({ key }) => demo.formats[key].split('\n').length),
);

export function FormatViewer() {
  const [active, setActive] = useState<(typeof formats)[number]>(formats[1]);

  return (
    <div className="terminal min-w-0 overflow-hidden rounded-xl">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-white/10 px-4 py-2.5 sm:px-5">
        <pre className="min-w-0 flex-1 basis-60 whitespace-pre-wrap [overflow-wrap:anywhere]">
          <span className="term-key select-none">$ </span>
          {demo.formats.command}
          {active.flag ? (
            <>
              {' '}
              <span className="term-key whitespace-nowrap">{active.flag}</span>
            </>
          ) : null}
        </pre>
        <div role="group" aria-label="Output format" className="-mr-1.5 flex gap-0.5">
          {formats.map((format) => (
            <button
              key={format.key}
              type="button"
              aria-pressed={format.key === active.key}
              onClick={() => setActive(format)}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-[0.8125rem] font-medium',
                format.key === active.key
                  ? 'bg-white/12 text-white'
                  : 'text-[#a4a9b0] hover:text-white',
              )}
            >
              {format.name}
            </button>
          ))}
        </div>
      </div>
      <pre
        tabIndex={0}
        aria-label="Output"
        style={{ minHeight: `calc(${tallest} * 1.65em + 2.5rem)` }}
        className="overflow-x-auto px-4 py-5 sm:px-5"
      >
        <Output text={demo.formats[active.key]} structured={active.key !== 'table'} />
      </pre>
    </div>
  );
}
