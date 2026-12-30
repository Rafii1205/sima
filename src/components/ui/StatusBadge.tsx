import { STOCK_STATUS_LABELS } from '../../data/masterData';
import type { StockStatus } from '../../types';
import { cn } from '../../utils/cn';

const styles: Record<StockStatus, { badge: string; dot: string }> = {
  aman: {
    badge: 'bg-light-surface-variant text-light-primary',
    dot: 'bg-light-primary',
  },
  menipis: {
    badge: 'bg-light-secondary-container text-light-on-secondary-container',
    dot: 'bg-light-on-secondary-container',
  },
  kritis: {
    badge: 'bg-light-error-container text-light-on-error-container',
    dot: 'bg-light-error',
  },
};

export function StatusBadge({ status, className }: { status: StockStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-caption font-semibold leading-none',
        styles[status].badge,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', styles[status].dot)} aria-hidden="true" />
      {STOCK_STATUS_LABELS[status]}
    </span>
  );
}
