import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Icon } from './Icon';
import { NumericText } from './NumericText';

export type KpiAccent = 'neutral' | 'primary' | 'secondary' | 'error';

const accentStyles: Record<KpiAccent, { icon: string; value: string }> = {
  neutral: {
    icon: 'bg-light-surface-container-low text-light-on-surface-variant',
    value: 'text-light-on-surface',
  },
  primary: {
    icon: 'bg-light-surface-variant text-light-primary',
    value: 'text-light-primary',
  },
  secondary: {
    icon: 'bg-light-secondary-container text-light-on-secondary-container',
    value: 'text-light-secondary',
  },
  error: {
    icon: 'bg-light-error-container text-light-on-error-container',
    value: 'text-light-error',
  },
};

interface KpiCardProps {
  label: string;
  value: ReactNode;
  icon: string;
  hint?: ReactNode;
  accent?: KpiAccent;
  highlight?: boolean;
  valueClassName?: string;
  className?: string;
}

export function KpiCard({
  label,
  value,
  icon,
  hint,
  accent = 'neutral',
  highlight = false,
  valueClassName,
  className,
}: KpiCardProps) {
  const accentStyle = accentStyles[accent];
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col justify-between gap-3 rounded-card border p-3 sm:p-gutter-md lg:p-gutter-lg',
        highlight
          ? 'border-light-primary bg-light-surface-container-low'
          : 'border-light-outline-variant bg-light-surface-container-lowest',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="pt-0.5 text-label font-medium leading-snug text-light-on-surface-variant">
          {label}
        </p>
        <span
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-control',
            accentStyle.icon,
          )}
        >
          <Icon name={icon} size={18} />
        </span>
      </div>
      <div className="min-w-0">
        <div
          className={cn(
            'whitespace-nowrap font-mono font-semibold tabular-nums leading-tight tracking-tight',
            accentStyle.value,
            valueClassName ??
              'text-[clamp(0.875rem,3.9vw,1rem)] sm:text-2xl lg:text-lg xl:text-2xl',
          )}
        >
          {value}
        </div>
        {hint && (
          <div className="mt-1.5 text-caption leading-4 text-light-on-surface-variant">
            {typeof hint === 'string' ? <NumericText text={hint} /> : hint}
          </div>
        )}
      </div>
    </div>
  );
}
