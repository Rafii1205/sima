import type { WeeklyBucket } from '../../types';
import { formatCompactRupiah, formatRupiah } from '../../utils/format';
import { cn } from '../../utils/cn';

function getNiceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 100_000;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalized = value / magnitude;
  const nice =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10;
  return nice * magnitude;
}

const TICK_FRACTIONS = [0, 0.25, 0.5, 0.75, 1];

interface BarProps {
  value: number;
  niceMax: number;
  label: string;
  colorClassName: string;
}

function Bar({ value, niceMax, label, colorClassName }: BarProps) {
  const rawPercent = (value / niceMax) * 100;
  const heightPercent = value > 0 ? Math.min(100, Math.max(rawPercent, 2)) : 0;
  const accessibleLabel = `${label}: ${formatRupiah(value)}`;

  return (
    <div
      role="img"
      tabIndex={0}
      aria-label={accessibleLabel}
      title={accessibleLabel}
      className="group flex h-full w-full max-w-[26px] items-end outline-none sm:max-w-[32px]"
    >
      <div
        className={cn(
          'relative w-full rounded-t-control transition duration-fast ease-out group-hover:opacity-90 group-focus-visible:ring-2 group-focus-visible:ring-light-primary group-focus-visible:ring-offset-2',
          colorClassName,
        )}
        style={{ height: `${heightPercent}%` }}
      >
        <span className="pointer-events-none absolute -top-8 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-control bg-light-on-surface px-2 py-1 font-mono text-caption font-medium tabular-nums text-light-surface-container-lowest group-hover:block group-focus-visible:block">
          {formatRupiah(value)}
        </span>
      </div>
    </div>
  );
}

export function WeeklyCashFlowChart({ data }: { data: WeeklyBucket[] }) {
  const maxValue = data.reduce(
    (max, bucket) => Math.max(max, bucket.income, bucket.cogsPlusExpense),
    0,
  );
  const niceMax = getNiceMax(maxValue);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption text-light-on-surface-variant">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-light-primary" aria-hidden="true" />
          Pemasukan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-light-secondary" aria-hidden="true" />
          HPP + Beban
        </span>
        <span className="ml-auto hidden text-caption text-light-on-surface-variant sm:inline">
          Arahkan kursor atau fokus ke batang untuk melihat nominal
        </span>
      </div>

      <div className="relative pl-[68px] sm:pl-[84px]">
        <div className="relative h-[236px] sm:h-[252px]">
          {TICK_FRACTIONS.map((fraction) => (
            <div
              key={fraction}
              className="absolute inset-x-0 flex -translate-y-1/2 items-center"
              style={{ bottom: `${fraction * 100}%` }}
              aria-hidden="true"
            >
              <span className="absolute right-full mr-2 w-[58px] text-right font-mono text-[11px] leading-none tabular-nums text-light-on-surface-variant">
                {formatCompactRupiah(niceMax * fraction)}
              </span>
              <div
                className={cn(
                  'w-full border-t',
                  fraction === 0
                    ? 'border-light-outline-variant'
                    : 'border-dashed border-light-outline-variant/70',
                )}
              />
            </div>
          ))}

          <div className="absolute inset-0 grid grid-cols-4 gap-2 sm:gap-4">
            {data.map((bucket) => (
              <div
                key={bucket.week}
                className="flex h-full min-w-0 items-end justify-center gap-1.5 sm:gap-3"
              >
                <Bar
                  value={bucket.income}
                  niceMax={niceMax}
                  label={`Pemasukan Minggu ${bucket.week}`}
                  colorClassName="bg-light-primary"
                />
                <Bar
                  value={bucket.cogsPlusExpense}
                  niceMax={niceMax}
                  label={`HPP dan beban Minggu ${bucket.week}`}
                  colorClassName="bg-light-secondary"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-4">
          {data.map((bucket) => (
            <div key={bucket.week} className="min-w-0 text-center">
              <p className="truncate text-label font-semibold text-light-on-surface">
                {bucket.label}
              </p>
              <p className="mt-0.5 truncate font-mono text-[11px] leading-4 tabular-nums text-light-on-surface-variant">
                {bucket.rangeLabel}
              </p>
            </div>
          ))}
        </div>
      </div>

      <table className="sr-only">
        <caption>Arus kas dan HPP mingguan</caption>
        <thead>
          <tr>
            <th scope="col">Minggu</th>
            <th scope="col">Pemasukan</th>
            <th scope="col">HPP dan Beban</th>
          </tr>
        </thead>
        <tbody>
          {data.map((bucket) => (
            <tr key={bucket.week}>
              <th scope="row">{bucket.label}</th>
              <td>{formatRupiah(bucket.income)}</td>
              <td>{formatRupiah(bucket.cogsPlusExpense)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
