import { CopyButton } from '@/components/copy-button';

/** A command shown in full, with a copy button. Only long addresses may break. */
export function CommandLine({ command }: { command: string }) {
  return (
    <div className="flex items-start rounded-xl bg-raised pl-4 pr-1">
      <code className="terminal min-w-0 flex-1 py-3 [overflow-wrap:anywhere]">
        {command.split(' ').map((word, index) => (
          <span key={index}>
            {index > 0 ? ' ' : null}
            <span className={word.length < 32 ? 'whitespace-nowrap' : undefined}>{word}</span>
          </span>
        ))}
      </code>
      <CopyButton text={command} label="Copy command" />
    </div>
  );
}
