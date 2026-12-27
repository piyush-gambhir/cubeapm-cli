'use client';

import { useEffect, useRef, useState } from 'react';
import { ProductIcon as Mark } from '@/components/product-icon';
import { home } from '@/lib/home';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';

const { reads, writes, service } = home.agent;
const lanes = [
  { command: reads[0], writes: false },
  { command: writes[0], writes: true },
  { command: reads[1], writes: false },
  { command: writes[1], writes: true },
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
    <div ref={root} className={cn('gate', locked && 'gate-locked', !seen && 'is-still')}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          role="switch"
          aria-checked={locked}
          onClick={() => setLocked(!locked)}
          className="flex items-center gap-3 rounded-full bg-lift py-2 pl-2 pr-4 font-mono text-sm hover:bg-[color-mix(in_oklab,var(--lift)_90%,white)]"
        >
          <span aria-hidden="true" className="gate-switch" />
          --read-only
        </button>
        <p aria-live="polite" className="text-soft">
          {locked
            ? 'On. Your agent can look at everything and change nothing.'
            : 'Off. Your agent can do whatever your login allows.'}
        </p>
      </div>

      <div aria-hidden="true" className="gate-field mt-8">
        <div className="gate-end left-0">Your agent</div>
        <div className="gate-end right-0 text-right">{service}</div>
        <div className="gate-lanes">
          {lanes.map(({ command, writes: change }, index) => (
            <div key={command} className="gate-lane">
              <span
                className={cn('gate-command', change && 'gate-change')}
                style={{ animationDelay: `${index * -1.45}s` }}
              >
                {command}
              </span>
            </div>
          ))}
        </div>
        <div className="gate-post">
          <Mark name="cubeapm" className="size-9 sm:size-14" />
          <span className="font-mono text-xs text-soft">{site.binary}</span>
        </div>
      </div>
    </div>
  );
}
