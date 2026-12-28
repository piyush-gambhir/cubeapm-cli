'use client';

import { useEffect, useRef, useState } from 'react';
import { ProductIcon } from '@/components/product-icon';
import { home } from '@/lib/home';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';

const { reads, writes, service } = home.agent;
const lanes = [
  { command: reads[0], change: false },
  { command: writes[0], change: true },
  { command: reads[1], change: false },
  { command: writes[1], change: true },
];

/** Commands travel from the agent to the tool. The switch decides which ones arrive. */
export function Gate() {
  const [locked, setLocked] = useState(true);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    if (root.current) watcher.observe(root.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <div
      ref={root}
      className={cn(
        'gate rounded-3xl bg-tint p-5 sm:p-8',
        locked && 'gate-locked',
        !seen && 'gate-still',
      )}
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          role="switch"
          aria-checked={locked}
          onClick={() => setLocked(!locked)}
          className="flex h-11 items-center gap-3 rounded-full bg-lift pl-2.5 pr-4 font-mono text-sm"
        >
          <span aria-hidden="true" className="gate-switch" />
          --read-only
        </button>
        <p aria-live="polite" className="text-soft">
          {locked
            ? `On. Your agent can look at everything, but change nothing in ${service}.`
            : 'Off. Your agent can do whatever your login allows.'}
        </p>
      </div>

      <div aria-hidden="true" className="mt-7">
        <div className="mb-2 flex justify-between text-lg font-semibold">
          <span>Your agent</span>
          <span>{service}</span>
        </div>
        <div className="gate-field">
          {lanes.map(({ command, change }, index) => (
            <div key={command} className="gate-lane">
              <span
                className={cn('gate-command', change && 'gate-change')}
                style={{ animationDelay: `${index * -1.45}s` }}
              >
                {command}
              </span>
            </div>
          ))}
          <div className="gate-post">
            <ProductIcon name={site.logo} className="size-9 p-1 sm:size-12 sm:rounded-xl sm:p-2" />
            <span className="font-mono text-sm font-medium max-sm:hidden">{site.binary}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
