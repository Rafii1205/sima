import type { CSSProperties } from 'react';
import { cn } from '../../utils/cn';

interface IconProps {
  name: string;
  filled?: boolean;
  size?: number;
  className?: string;
}

export function Icon({ name, filled = false, size = 20, className }: IconProps) {
  const style: CSSProperties = { fontSize: `${size}px`, width: `${size}px`, height: `${size}px` };
  return (
    <span
      aria-hidden="true"
      className={cn('material-symbols-outlined shrink-0 select-none', filled && 'icon-filled', className)}
      style={style}
    >
      {name}
    </span>
  );
}
