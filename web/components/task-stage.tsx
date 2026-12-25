'use client';

import { type KeyboardEvent, useRef, useState } from 'react';
import { CopyButton } from '@/components/copy-button';
import { Output } from '@/components/output';
import { cn } from '@/lib/utils';
import demo from '@/lib/demo.json';

const tallest = Math.max(
  10,
  ...demo.tasks.map(({ output }) => output.split('\n').length),
);

export function TaskStage() {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const task = demo.tasks[active];

  function choose(index: number) {
    if (index === active) return;
    setActive(index);
    setTouched(true);
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = demo.tasks.length - 1;
    const next = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="grid gap-3 rounded-2xl bg-tint p-3 text-tint-ink sm:p-4 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-4">
      <div className="flex flex-col">
        <div
          role="tablist"
          aria-label="Things you can do"
          aria-orientation="vertical"
          onKeyDown={onKeyDown}
          className="grid grid-cols-2 gap-1 lg:grid-cols-1"
        >
          {demo.tasks.map(({ label }, index) => (
            <button
              key={label}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              id={`task-${index}`}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-controls="task-output"
              tabIndex={index === active ? 0 : -1}
              onClick={() => choose(index)}
              className={cn(
                'rounded-lg px-3 py-2.5 text-left text-[0.9375rem] font-medium leading-snug',
                index === active
                  ? 'bg-page text-ink'
                  : 'hover:bg-[color-mix(in_oklab,var(--page)_40%,transparent)]',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-auto hidden px-3 pb-1.5 text-[0.8125rem] lg:block">
          Real output, sample data.
        </p>
      </div>

      <div
        id="task-output"
        role="tabpanel"
        aria-labelledby={`task-${active}`}
        className="terminal terminal-large min-w-0 overflow-hidden rounded-xl"
      >
        <div className="flex items-start gap-3 border-b border-white/10 py-2 pl-4 pr-2 sm:pl-5">
          <pre
            key={task.command}
            className={cn(
              'min-w-0 flex-1 whitespace-pre-wrap py-1.5 [overflow-wrap:anywhere]',
              touched && 'term-typed',
            )}
          >
            <span className="term-key select-none">$ </span>
            {task.command}
          </pre>
          <CopyButton
            text={task.command}
            label="Copy command"
            className="text-[#8d939b] hover:bg-white/10 hover:text-white"
          />
        </div>
        <pre
          key={active}
          tabIndex={0}
          aria-label="Output"
          style={{ minHeight: `calc(${tallest} * 1.65em + 2.5rem)` }}
          className={cn('overflow-x-auto px-4 py-5 sm:px-5', touched && 'term-shown')}
        >
          <Output text={task.output} />
        </pre>
      </div>
      <p className="px-1 text-[0.8125rem] lg:hidden">Real output, sample data.</p>
    </div>
  );
}
