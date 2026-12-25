'use client';

import { type KeyboardEvent, useRef, useState } from 'react';
import { CopyButton } from '@/components/copy-button';
import { Mark } from '@/components/mark';
import { Output } from '@/components/output';
import { cn } from '@/lib/utils';
import demo from '@/lib/demo.json';

const sessions = demo.sessions;

/** Pick a request, see the commands the agent runs and what it answers. */
export function AgentStage() {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function choose(index: number) {
    if (index === active) return;
    setActive(index);
    setTouched(true);
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = sessions.length - 1;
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
    <div className="grid gap-3 rounded-2xl bg-tint p-3 text-tint-ink sm:p-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-4">
      <div className="flex flex-col">
        <p className="px-3 pb-2 pt-1 text-[0.8125rem] lg:pt-2">You ask</p>
        <div
          role="tablist"
          aria-label="Things to ask for"
          aria-orientation="vertical"
          onKeyDown={onKeyDown}
          className="grid gap-1"
        >
          {sessions.map(({ ask }, index) => (
            <button
              key={ask}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              id={`ask-${index}`}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-controls={`session-${index}`}
              tabIndex={index === active ? 0 : -1}
              onClick={() => choose(index)}
              className={cn(
                'rounded-lg px-3 py-3 text-left font-medium leading-snug',
                index === active
                  ? 'bg-page text-ink'
                  : 'hover:bg-[color-mix(in_oklab,var(--page)_40%,transparent)]',
              )}
            >
              {ask}
            </button>
          ))}
        </div>
        <p className="mt-auto hidden px-3 pb-1.5 pt-6 text-[0.8125rem] leading-snug lg:block">
          Real commands and output, with sample data. The answers are examples.
        </p>
      </div>

      {/* Every session shares one grid cell, so the page never jumps. */}
      <div className="grid min-w-0">
        {sessions.map(({ ask, steps, answer }, index) => (
          <div
            key={ask}
            id={`session-${index}`}
            role="tabpanel"
            aria-labelledby={`ask-${index}`}
            className={cn(
              'flex min-w-0 flex-col gap-3 [grid-area:1/1]',
              index !== active && 'invisible',
              index === active && touched && 'session-playing',
            )}
          >
            <div className="terminal terminal-large flex-1 overflow-hidden rounded-xl">
              {steps.map(({ command, output }, step) => (
                <div
                  key={command}
                  className="session-part border-white/10 [&+&]:border-t"
                  style={{ animationDelay: `${step * 260}ms` }}
                >
                  <div className="flex items-start gap-3 pl-4 pr-2 pt-2 sm:pl-5">
                    <pre className="min-w-0 flex-1 whitespace-pre-wrap py-1.5 [overflow-wrap:anywhere]">
                      <span className="term-key select-none">$ </span>
                      {command}
                    </pre>
                    <CopyButton
                      text={command}
                      label="Copy command"
                      className="text-[#8d939b] hover:bg-white/10 hover:text-white"
                    />
                  </div>
                  <pre
                    tabIndex={0}
                    aria-label="Output"
                    className="overflow-x-auto px-4 pb-4 pt-1 text-[#b9bec5] sm:px-5"
                  >
                    <Output text={output} />
                  </pre>
                </div>
              ))}
            </div>
            <div
              className="session-part flex gap-3.5 rounded-xl bg-page px-4 py-4 text-ink sm:px-5"
              style={{ animationDelay: `${steps.length * 260}ms` }}
            >
              <Mark className="mt-px size-6 shrink-0" />
              <div>
                <p className="text-[0.8125rem] text-soft">Your agent answers</p>
                <p className="mt-0.5 max-w-[42rem] text-[1.0625rem] leading-relaxed">{answer}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="px-1 text-[0.8125rem] lg:hidden">
        Real commands and output, with sample data. The answers are examples.
      </p>
    </div>
  );
}
