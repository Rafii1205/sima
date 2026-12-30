import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Icon } from './Icon';
import { NumericText } from './NumericText';

interface FormFieldProps {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

export function FormField({
  label,
  htmlFor,
  hint,
  error,
  optional = false,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-center justify-between gap-2 text-label font-semibold text-light-on-surface"
      >
        <span>{label}</span>
        {optional && (
          <span className="text-caption font-normal text-light-on-surface-variant">Opsional</span>
        )}
      </label>
      {children}
      {error ? (
        <p role="alert" className="flex items-start gap-1 text-caption leading-4 text-light-error">
          <Icon name="error" size={14} className="mt-px" />
          <span>
            <NumericText text={error} />
          </span>
        </p>
      ) : hint ? (
        <div className="text-caption leading-4 text-light-on-surface-variant">
          {typeof hint === 'string' ? <NumericText text={hint} /> : hint}
        </div>
      ) : null}
    </div>
  );
}
