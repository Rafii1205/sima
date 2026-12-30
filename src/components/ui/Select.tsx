import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { Icon } from './Icon';
import { inputBaseClass, inputErrorClass } from './formStyles';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, children, hasError = false, ...props },
  ref,
) {
  return (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          inputBaseClass,
          'cursor-pointer appearance-none pr-9',
          hasError && inputErrorClass,
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <Icon
        name="expand_more"
        size={20}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant"
      />
    </div>
  );
});
