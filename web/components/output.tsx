import { Fragment, type ReactNode } from 'react';

const upperHeads = /^(?=.*[A-Z]{2})[A-Z0-9][A-Z0-9 _\-/().%#>]*$/;
const lowerHeads = /^[A-Za-z_]+(?:(?: {2,}|,)[A-Za-z_]+)+$/;
const failure = /\b(ERROR|FAILURE|FAILED|FAIL)\b/;

function line(text: string, hasRowsBelow: boolean): ReactNode {
  if (/^(Error|reckon):(?! saved)/.test(text)) return <span className="text-stop">{text}</span>;
  if (hasRowsBelow && (upperHeads.test(text) || lowerHeads.test(text)))
    return <span className="text-soft">{text}</span>;
  return text
    .split(failure)
    .map((part, index) =>
      index % 2 ? (
        <span key={index} className="text-stop">
          {part}
        </span>
      ) : (
        part
      ),
    );
}

/** Prints recorded output, colouring only what helps you scan it. */
export function Output({ text }: { text: string }) {
  return text.split('\n').map((row, index, rows) => (
    <Fragment key={index}>
      {index > 0 ? '\n' : null}
      {line(row, index < rows.length - 1)}
    </Fragment>
  ));
}
