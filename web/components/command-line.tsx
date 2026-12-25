import { Fragment } from 'react';
import { CopyButton } from '@/components/copy-button';
import { cn } from '@/lib/utils';

/** A command shown in full, with a copy button. Long commands wrap. */
export function CommandLine({
  command,
  label = 'Copy command',
  className,
}: {
  command: string;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg border border-line bg-raised py-1.5 pl-4 pr-1.5',
        className,
      )}
    >
      <code className="min-w-0 flex-1 text-balance py-2 font-mono text-[0.8125rem] leading-5 [overflow-wrap:anywhere]">
        {command.split(' ').map((word, index) => (
          <Fragment key={index}>
            {index > 0 ? ' ' : null}
            {/* Flags stay whole; only long addresses may break. */}
            <span className={word.length < 32 ? 'whitespace-nowrap' : undefined}>
              {word}
            </span>
          </Fragment>
        ))}
      </code>
      <CopyButton text={command} label={label} className="text-soft hover:text-ink" />
    </div>
  );
}
