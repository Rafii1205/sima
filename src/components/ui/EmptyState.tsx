import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { NumericText } from './NumericText';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon = 'inbox', title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-card border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant">
        <Icon name={icon} size={24} />
      </span>
      <p className="mt-3 font-display text-title font-bold text-light-on-surface">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-body-sm leading-5 text-light-on-surface-variant">
          <NumericText text={description} />
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
