import React from 'react';
import { cn } from '../../lib/utils';

interface ChoiceChipProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  selected: boolean;
}

export default function ChoiceChip({ selected, className, children, ...rest }: ChoiceChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'px-4 py-2 rounded-full border-2 text-sm font-bold transition-all',
        selected
          ? 'bg-primary-700 border-primary-700 text-white'
          : 'bg-white border-ink-100 text-ink-600 hover:border-primary-300',
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
