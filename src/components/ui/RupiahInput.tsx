import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { formatNumber, parseRupiahInput } from '../../utils/format';
import { inputBaseClass, inputErrorClass } from './formStyles';

interface RupiahInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: number;
  onValueChange: (value: number) => void;
  hasError?: boolean;
}

export const RupiahInput = forwardRef<HTMLInputElement, RupiahInputProps>(function RupiahInput(
  { value, onValueChange, hasError = false, className, placeholder = '0', ...props },
  ref,
) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-body-sm font-medium text-light-on-surface-variant">
        Rp
      </span>
      <input
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value > 0 ? formatNumber(value, 0) : ''}
        placeholder={placeholder}
        onChange={(event) => onValueChange(parseRupiahInput(event.target.value))}
        className={cn(
          inputBaseClass,
          'pl-10 pr-3 text-right font-mono font-medium tabular-nums',
          hasError && inputErrorClass,
          className,
        )}
        {...props}
      />
    </div>
  );
});
