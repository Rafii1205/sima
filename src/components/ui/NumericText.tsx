import { Fragment } from 'react';

/**
 * Cocokkan token nominal Rupiah, persentase, dan angka bulat di dalam teks
 * agar otomatis memakai font monospace + tabular-nums.
 */
const NUMERIC_TOKEN = /(-?Rp \d+(?:\.\d+)*|-?\d+(?:,\d+)?%|\b\d+\b)/g;

export function NumericText({ text }: { text: string }) {
  const parts = text.split(NUMERIC_TOKEN);
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <span key={index} className="whitespace-nowrap font-mono font-medium tabular-nums">
            {part}
          </span>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}
