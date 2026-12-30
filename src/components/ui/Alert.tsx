import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Icon } from './Icon';

export type AlertTone = 'success' | 'error' | 'warning' | 'info';

const styles: Record<AlertTone, { wrapper: string; icon: string }> = {
  success: {
    wrapper: 'border-light-primary/25 bg-light-surface-container-low text-light-primary',
    icon: 'check_circle',
  },
  error: {
    wrapper: 'border-light-error/25 bg-light-error-container text-light-on-error-container',
    icon: 'error',
  },
  warning: {
    wrapper:
      'border-light-secondary-container bg-light-secondary-container/25 text-light-on-secondary-container',
    icon: 'warning',
  },
  info: {
    wrapper: 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant',
    icon: 'info',
  },
};

export function Alert({
  tone = 'info',
  children,
  className,
}: {
  tone?: AlertTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2 rounded-card border px-3 py-2.5 text-body-sm leading-5',
        styles[tone].wrapper,
        className,
      )}
    >
      <Icon name={styles[tone].icon} size={18} className="mt-0.5" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
