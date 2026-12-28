'use client';

import { type KeyboardEvent, useRef, useState } from 'react';
import { CopyButton } from '@/components/copy-button';
import { Output } from '@/components/output';
import demo from '@/lib/demo.json';
import { home } from '@/lib/home';
import { Scene } from '@/lib/scene';
import { cn } from '@/lib/utils';

const { examples } = home;

/** Three recorded requests: what was asked, what ran, and what came back. */
export function Demo() {
  const [active, setActive] = useState(0);
  const [raw, setRaw] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function navigate(event: KeyboardEvent) {
    const count = examples.length;
    const next = {
      ArrowRight: (active + 1) % count,
      ArrowLeft: (active + count - 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="@container rounded-3xl bg-tint p-2 sm:p-3">
      <div
        role="tablist"
        aria-label="Command examples"
        className="flex gap-1"
        onKeyDown={navigate}
      >
        {examples.map(({ title, icon: Icon }, index) => (
          <button
            key={title}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            id={`ask-${index}`}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-controls={`session-${index}`}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            className="flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-2 text-[0.9375rem] font-medium text-soft hover:text-ink aria-selected:bg-accent aria-selected:text-on-accent sm:flex-none sm:px-4"
          >
            <Icon className="size-4 max-sm:hidden" />
            {title}
          </button>
        ))}
      </div>

      <div className="grid">
        {demo.sessions.map(({ ask, steps, answer }, index) => (
          <div
            key={ask}
            role="tabpanel"
            id={`session-${index}`}
            aria-labelledby={`ask-${index}`}
            className={cn(
              'min-w-0 gap-3 pt-3 [grid-area:1/1] @3xl:grid @3xl:grid-cols-2',
              index === active ? 'grid' : 'invisible hidden',
            )}
          >
            <div className="flex min-w-0 flex-col justify-center gap-5 px-3 py-4 @3xl:p-8">
              <h3 className="text-balance text-2xl font-semibold leading-[1.1] tracking-[-0.03em] @3xl:text-[2.25rem]">
                {ask}
              </h3>
              <div className="grid gap-2">
                {steps.map(({ command }) => (
                  <div
                    key={command}
                    className="flex items-start rounded-xl bg-lift pl-4 pr-0.5 @3xl:pr-1"
                  >
                    <code className="terminal min-w-0 flex-1 whitespace-pre-wrap py-3 [overflow-wrap:anywhere]">
                      {/* Breaks fall between words, never before a pipe. Only a word longer than the line breaks inside. */}
                      {command
                        .replace(' | jq', ' |\n  jq')
                        .split(/(\s+(?!\|))/)
                        .map((part, at) =>
                          at % 2 ? (
                            part
                          ) : (
                            <span key={at} className="inline-block">
                              {part}
                            </span>
                          ),
                        )}
                    </code>
                    <CopyButton text={command} label={`Copy ${command.split(' |')[0]}`} />
                  </div>
                ))}
              </div>
              <p className="leading-relaxed text-soft">{answer}</p>
            </div>

            <div className="flex min-w-0 flex-col rounded-xl bg-lift p-3 @3xl:p-5">
              <div className="mb-2 flex items-center justify-between pl-1">
                <h4 className="font-semibold">{raw ? 'Terminal output' : 'Sample result'}</h4>
                <button
                  type="button"
                  aria-pressed={raw}
                  onClick={() => setRaw(!raw)}
                  className="h-11 rounded-lg bg-raised px-3 text-sm font-medium text-soft hover:text-ink aria-pressed:text-accent-ink"
                >
                  Raw output
                </button>
              </div>
              {/* Both views share one cell, so switching never moves the page. */}
              <div className="grid min-w-0 flex-1">
                <pre
                  tabIndex={raw ? 0 : -1}
                  aria-label="Terminal output"
                  className={cn(
                    'terminal max-h-96 min-w-0 overflow-auto rounded-lg bg-page p-4 [grid-area:1/1]',
                    raw ? 'appear' : 'invisible',
                  )}
                >
                  <Output text={steps.map(({ output }) => output).join('\n\n')} />
                </pre>
                <div className={cn('min-w-0 [grid-area:1/1]', raw ? 'invisible' : 'appear')}>
                  <Scene session={index} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
