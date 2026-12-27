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
    <div className="handoff">
      <p className="min-w-0 flex-1 text-left text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere]">
        <span className="block text-sm text-soft">Send this to your coding agent</span>
        {handoffMessage}
      </p>
      <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 sm:flex-col">
        <button
          type="button"
          onClick={() => {
            if (!navigator.clipboard) {
              const field = document.createElement('textarea');
              field.value = handoffMessage;
              document.body.append(field);
              field.select();
              setCopied(document.execCommand('copy'));
              field.remove();
              return;
            }
            navigator.clipboard.writeText(handoffMessage).then(
              () => setCopied(true),
              () => setCopied(false),
            );
          }}
          className="inline-flex h-11 items-center gap-2.5 rounded-full bg-ink px-5 font-medium text-page hover:bg-[color-mix(in_oklab,var(--ink)_86%,var(--page))]"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy message'}</span>
        </button>
        <a href="#set-up" className="text-link text-sm">
          Set it up yourself
        </a>
      </div>
    </div>
  );
}
