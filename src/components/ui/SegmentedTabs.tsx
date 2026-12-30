import { cn } from '../../utils/cn';
import { Icon } from './Icon';

export interface SegmentedTabOption<T extends string> {
  value: T;
  label: string;
  icon?: string;
  badge?: number | string;
}

interface SegmentedTabsProps<T extends string> {
  options: SegmentedTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  tone?: 'primary' | 'danger';
  fullWidth?: boolean;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  tone = 'primary',
  fullWidth = false,
  className,
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'items-center gap-1 rounded-control border border-light-outline-variant bg-light-surface-container-low p-1',
        fullWidth ? 'flex w-full' : 'inline-flex max-w-full overflow-x-auto no-scrollbar',
        className,
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-control px-3 text-label font-semibold transition duration-fast ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset',
              fullWidth && 'flex-1',
              isActive
                ? tone === 'danger'
                  ? 'bg-light-error-container text-light-on-error-container ring-1 ring-inset ring-light-error/25'
                  : 'bg-light-surface-variant text-light-primary ring-1 ring-inset ring-light-outline-variant/70'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-lowest hover:text-light-on-surface',
              tone === 'danger' ? 'focus-visible:ring-light-error' : 'focus-visible:ring-light-primary',
            )}
          >
            {option.icon && <Icon name={option.icon} size={16} />}
            <span>{option.label}</span>
            {option.badge !== undefined && (
              <span
                className={cn(
                  'font-mono text-caption font-medium tabular-nums',
                  isActive ? 'opacity-80' : 'text-light-on-surface-variant',
                )}
              >
                {option.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
