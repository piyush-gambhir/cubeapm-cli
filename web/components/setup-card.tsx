'use client';

import { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { handoffMessage } from '@/lib/agent-setup';
import { home } from '@/lib/home';
import { site } from '@/lib/site';

const { signIn } = home;
const ways = [
  {
    title: 'Agent',
    note: 'Send this message to your coding agent.',
    text: handoffMessage,
    label: 'Copy message',
  },
  {
    title: 'Install',
    note: 'Inspect the installer before running it in your shell.',
    text: site.installCommand,
    label: 'Copy command',
    code: true,
  },
  {
    title: 'Sign in',
    note: signIn.body,
    text: signIn.command,
    label: 'Copy command',
    code: true,
  },
];

const allSteps =
  'inline-flex h-11 items-center gap-1.5 text-[0.9375rem] font-medium text-soft hover:text-ink';

/** The three ways to start. All of them hold their space, so the page never jumps. */
export function SetupCard() {
  const [active, setActive] = useState(0);

  return (
    <div className="setup w-full max-w-[46rem] rounded-2xl bg-page p-2 text-left text-ink">
      <div role="group" aria-label="Ways to start" className="flex gap-1">
        {ways.map(({ title }, index) => (
          <button
            key={title}
            type="button"
            aria-pressed={index === active}
            onClick={() => setActive(index)}
            className="h-11 flex-1 rounded-lg px-4 text-[0.9375rem] font-medium text-soft hover:text-ink aria-pressed:bg-accent aria-pressed:text-on-accent sm:flex-none"
          >
            {title}
          </button>
        ))}
        <a href="#set-up" className={`${allSteps} ml-auto px-4 max-sm:hidden`}>
          All the steps <ArrowDown className="size-4" />
        </a>
      </div>
      <div className="grid px-3 pb-2 pt-3 sm:px-4 sm:pb-3">
        {ways.map(({ title, note, text, label, code }, index) => (
          <div
            key={title}
            className={`flex min-w-0 flex-col gap-x-6 gap-y-3 [grid-area:1/1] sm:flex-row sm:items-center ${index === active ? 'appear' : 'invisible'}`}
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm text-soft">{note}</p>
              {code ? (
                <code className="mt-1.5 block font-mono text-sm leading-relaxed [overflow-wrap:anywhere]">
                  {text}
                </code>
              ) : (
                <p className="mt-1 leading-normal [overflow-wrap:anywhere]">{text}</p>
              )}
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-x-4 sm:my-auto">
              <CopyButton wide text={text} label={label} />
              <a
                href="#set-up"
                className={`${allSteps} sm:hidden`}
              >
                All the steps <ArrowDown className="size-4" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
