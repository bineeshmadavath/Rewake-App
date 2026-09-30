import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export type BadgeVariant = 'solid' | 'soft' | 'outline' | 'dark' | 'warning';
export type BadgeSize = 'sm' | 'md';

const variants: Record<BadgeVariant, string> = {
  solid: 'bg-primary-700 text-white',
  soft: 'bg-primary-50 text-primary-800',
  outline: 'bg-white text-ink-700 border border-ink-200',
  dark: 'bg-ink-900 text-white',
  warning: 'bg-warning-50 text-warning-700 border border-warning-700/15',
};

const sizes: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: LucideIcon;
  className?: string;
  children: React.ReactNode;
}

export default function Badge({ variant = 'soft', size = 'md', icon: Icon, className, children }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center rounded-xl font-bold whitespace-nowrap', variants[variant], sizes[size], className)}>
      {Icon && <Icon className="h-3 w-3" aria-hidden="true" />}
      {children}
    </span>
  );
}
