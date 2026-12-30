import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'tonal' | 'danger';
export type ButtonSize = 'xs' | 'sm' | 'md';

const base =
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-sans font-semibold transition duration-fast ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface disabled:cursor-not-allowed disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-light-primary text-light-surface-container-lowest hover:bg-light-primary-container focus-visible:ring-light-primary',
  outline:
    'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low focus-visible:ring-light-primary',
  ghost:
    'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:ring-light-primary',
  tonal:
    'bg-light-surface-variant text-light-primary hover:bg-light-surface-variant/80 focus-visible:ring-light-primary',
  danger:
    'bg-light-error text-light-surface-container-lowest hover:bg-light-on-error-container focus-visible:ring-light-error',
};

const sizes: Record<ButtonSize, string> = {
  xs: 'h-8 w-8 p-0 text-label',
  sm: 'h-9 px-3 text-label',
  md: 'h-11 px-4 text-body-sm',
};

export function buttonStyles(options: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  const { variant = 'primary', size = 'md', className } = options;
  return cn(base, variants[variant], sizes[size], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  );
});
