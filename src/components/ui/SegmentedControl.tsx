import { cn } from '../../lib/utils';

interface Option<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}

export default function SegmentedControl<T extends string>({ options, value, onChange, label, className }: SegmentedControlProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex p-1 bg-ink-50 rounded-full border border-ink-100', className)}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'px-5 py-2 rounded-full text-sm font-bold transition-all',
              active ? 'bg-white text-primary-800 shadow-sm' : 'text-ink-500 hover:text-ink-900'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
