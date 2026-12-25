import { Fragment, type ReactNode } from 'react';

const upperHeads = /^(?=.*[A-Z]{2})[A-Z0-9][A-Z0-9 _\-/().%#>]*$/;
const lowerHeads = /^[A-Za-z_]+(?:(?: {2,}|,)[A-Za-z_]+)+$/;
const failure = /\b(ERROR|FAILURE|FAILED|FAIL)\b/;
const pair = /^(\s*(?:- )?)("[^"]+"|[A-Za-z_][\w.-]*)(:)(.*)$/;

function line(text: string, structured: boolean, hasRowsBelow: boolean): ReactNode {
  if (/^(Error|reckon):/.test(text)) return <span className="term-stop">{text}</span>;
  if (structured) {
    const match = pair.exec(text);
    if (match) {
      return (
        <>
          {match[1]}
          <span className="term-key">{match[2]}</span>
          <span className="term-dim">{match[3]}</span>
          {match[4]}
        </>
      );
    }
  }
  if (hasRowsBelow && (upperHeads.test(text) || lowerHeads.test(text)))
    return <span className="term-dim">{text}</span>;
  return text
    .split(failure)
    .map((part, index) =>
      index % 2 ? (
        <span key={index} className="term-stop">
          {part}
        </span>
      ) : (
        part
      ),
    );
}

/** Prints recorded output, colouring only what helps you scan it. */
export function Output({ text, structured = false }: { text: string; structured?: boolean }) {
  return text.split('\n').map((row, index, rows) => (
    <Fragment key={index}>
      {index > 0 ? '\n' : null}
      {line(row, structured, index < rows.length - 1)}
    </Fragment>
  ));
}
