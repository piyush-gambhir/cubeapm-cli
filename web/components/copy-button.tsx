'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

export async function copy(text: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);

  // Pages served over plain http have no clipboard API.
  const field = document.createElement('textarea');
  field.value = text;
  document.body.append(field);
  field.select();
  const ok = document.execCommand('copy');
  field.remove();
  if (!ok) throw new Error('Copy failed');
}

export function CopyButton({
  text,
  label,
  wide = false,
}: {
  text: string;
  label: string;
  /** Show the label as the page's main button. */
  wide?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const Icon = copied ? Check : Copy;

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      aria-label={copied ? 'Copied' : label}
      onClick={() => {
        copy(text).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
      className={cn(
        'shrink-0 rounded-lg',
        wide
          ? 'flex h-12 w-44 items-center justify-center gap-2.5 whitespace-nowrap bg-ink px-3 font-semibold text-page hover:bg-highlight hover:text-on-accent'
          : 'grid size-11 place-items-center text-soft hover:text-ink',
      )}
    >
      <Icon className="size-4" />
      {wide ? (copied ? 'Copied' : label) : null}
    </button>
  );
}
