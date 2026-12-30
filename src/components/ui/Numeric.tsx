import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { formatNumber, formatPercent, formatRupiah } from '../../utils/format';

export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('font-mono font-medium tabular-nums', className)}>{children}</span>;
}

export function Money({
  value,
  signed = false,
  className,
}: {
  value: number;
  signed?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('whitespace-nowrap font-mono font-medium tabular-nums', className)}>
      {formatRupiah(value, { signed })}
    </span>
  );
}

export function Percent({
  value,
  decimals = 1,
  signed = false,
  className,
}: {
  value: number;
  decimals?: number;
  signed?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('whitespace-nowrap font-mono font-medium tabular-nums', className)}>
      {formatPercent(value, decimals, { signed })}
    </span>
  );
}

export function Quantity({
  value,
  decimals = 0,
  className,
}: {
  value: number;
  decimals?: number;
  className?: string;
}) {
  return (
    <span className={cn('font-mono font-medium tabular-nums', className)}>
      {formatNumber(value, decimals)}
    </span>
  );
}
