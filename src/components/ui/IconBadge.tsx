import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export type IconBadgeTone = 'brand' | 'solid' | 'outline' | 'dark' | 'success' | 'danger';
export type IconBadgeSize = 'sm' | 'md' | 'lg';

const tones: Record<IconBadgeTone, string> = {
  brand: 'bg-primary-50 text-primary-700',
  solid: 'bg-primary-700 text-white',
  outline: 'bg-white border border-ink-100 text-primary-700',
  dark: 'bg-ink-800 text-primary-300',
  success: 'bg-success-50 text-success-700',
  danger: 'bg-danger-50 text-danger-700',
};

const boxes: Record<IconBadgeSize, string> = { sm: 'h-9 w-9', md: 'h-12 w-12', lg: 'h-16 w-16' };
const glyphs: Record<IconBadgeSize, string> = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-8 w-8' };

interface IconBadgeProps {
  icon: LucideIcon;
  tone?: IconBadgeTone;
  size?: IconBadgeSize;
  round?: boolean;
  className?: string;
  iconClassName?: string;
}

export default function IconBadge({ icon: Icon, tone = 'brand', size = 'md', round, className, iconClassName }: IconBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center shrink-0 transition-colors',
        round ? 'rounded-full' : 'rounded-xl',
        boxes[size],
        tones[tone],
        className
      )}
    >
      <Icon className={cn(glyphs[size], 'transition-colors', iconClassName)} aria-hidden="true" />
    </span>
  );
}
