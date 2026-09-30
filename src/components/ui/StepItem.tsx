import { cn } from '../../lib/utils';

interface StepItemProps {
  num: number | string;
  title: string;
  desc?: string;
  variant?: 'card' | 'inline';
  className?: string;
}

export default function StepItem({ num, title, desc, variant = 'card', className }: StepItemProps) {
  const marker = (
    <span className="flex items-center justify-center h-11 w-11 rounded-full bg-primary-700 text-white font-display font-bold text-lg shrink-0">
      {num}
    </span>
  );

  if (variant === 'inline') {
    return (
      <div className={cn('flex items-start gap-4', className)}>
        {marker}
        <div className="pt-1.5">
          <h3 className="font-extrabold text-ink-900">{title}</h3>
          {desc && <p className="text-sm text-ink-500 leading-relaxed mt-1">{desc}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('bg-white p-8 rounded-2xl border border-ink-100 shadow-sm', className)}>
      <div className="flex items-center gap-4 mb-4">
        {marker}
        <h3 className="font-extrabold text-ink-900">{title}</h3>
      </div>
      {desc && <p className="text-sm text-ink-500 leading-relaxed">{desc}</p>}
    </div>
  );
}
