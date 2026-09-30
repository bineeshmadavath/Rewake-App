import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import IconBadge from './IconBadge';

interface StatChipProps {
  icon: LucideIcon;
  value: string;
  label?: string;
  className?: string;
}

export default function StatChip({ icon, value, label, className }: StatChipProps) {
  return (
    <div className={cn('bg-white rounded-2xl shadow-xl border border-ink-50 flex items-center gap-3 px-4 py-3', className)}>
      <IconBadge icon={icon} size="sm" round />
      <div>
        <p className="text-sm font-extrabold text-ink-900 leading-tight">{value}</p>
        {label && <p className="text-xs text-ink-400">{label}</p>}
      </div>
    </div>
  );
}
