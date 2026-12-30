import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Icon } from './Icon';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'secondary';

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-light-surface-container-low text-light-on-surface-variant',
  primary: 'bg-light-surface-variant text-light-primary',
  success: 'bg-light-surface-variant text-light-primary',
  warning: 'bg-light-secondary-container text-light-on-secondary-container',
  danger: 'bg-light-error-container text-light-on-error-container',
  secondary: 'bg-light-secondary text-light-surface-container-lowest',
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: string;
  className?: string;
}

export function Badge({ children, tone = 'neutral', icon, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-caption font-semibold leading-none',
        tones[tone],
        className,
      )}
    >
      {icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  );
}
