import React from 'react';
import { cn } from '../../lib/utils';

export type CardVariant = 'surface' | 'soft' | 'tint' | 'interactive' | 'dark';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

const variants: Record<CardVariant, string> = {
  surface: 'bg-white border border-ink-100',
  soft: 'bg-paper border border-ink-100',
  tint: 'bg-primary-50 border border-primary-100',
  interactive:
    'bg-white border border-ink-100 transition-all hover:border-primary-300 hover:shadow-lg hover:shadow-primary-100/50 hover:-translate-y-1',
  dark: 'bg-ink-900 border border-ink-800 text-white',
};

const paddings: Record<CardPadding, string> = {
  none: '',
  sm: 'p-5',
  md: 'p-7',
  lg: 'p-8 md:p-10',
};

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'figure' | 'article' | 'li' | 'section';
  variant?: CardVariant;
  padding?: CardPadding;
}

export default function Card({ as: Tag = 'div', variant = 'surface', padding = 'md', className, ...rest }: CardProps) {
  return <Tag className={cn('rounded-2xl', variants[variant], paddings[padding], className)} {...rest} />;
}
