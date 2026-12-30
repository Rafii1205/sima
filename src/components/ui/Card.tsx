import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Icon } from './Icon';
import { NumericText } from './NumericText';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-card border border-light-outline-variant bg-light-surface-container-lowest',
        className,
      )}
      {...props}
    />
  );
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  icon?: string;
  action?: ReactNode;
  className?: string;
}

export function CardHeader({ title, subtitle, icon, action, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-light-surface-container-low text-light-primary">
            <Icon name={icon} size={20} />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="font-display text-title font-bold leading-snug text-light-on-surface">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-body-sm leading-5 text-light-on-surface-variant">
              <NumericText text={subtitle} />
            </p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
