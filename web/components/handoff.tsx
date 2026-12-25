'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { handoffMessage } from '@/lib/agent-setup';

/** The message that gets an agent to set the tool up by itself. */
export function Handoff() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="rounded-xl border border-line bg-raised p-4 sm:p-5">
      <p className="text-sm text-soft">Send this to your coding agent</p>
      <p className="mt-2 text-[1.0625rem] leading-relaxed [overflow-wrap:anywhere]">
        {handoffMessage}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(handoffMessage).then(
              () => setCopied(true),
              () => setCopied(false),
            );
          }}
          className="inline-flex h-11 items-center gap-2.5 rounded-lg bg-ink px-4 font-medium text-page hover:bg-[color-mix(in_oklab,var(--ink)_86%,var(--page))]"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy message'}</span>
        </button>
        <a href="#set-up" className="text-link text-[0.9375rem]">
          Set it up yourself
        </a>
      </div>
    </div>
  );
}
