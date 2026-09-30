import React from 'react';
import { cn } from '../../lib/utils';

interface SectionHeaderProps {
  id?: string;
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  align?: 'center' | 'left';
  as?: 'h1' | 'h2' | 'h3';
  size?: 'page' | 'section';
  tone?: 'light' | 'dark';
  className?: string;
  children?: React.ReactNode;
}

export default function SectionHeader({
  id,
  eyebrow,
  title,
  subtitle,
  align = 'center',
  as: Heading = 'h2',
  size = 'section',
  tone = 'light',
  className,
  children,
}: SectionHeaderProps) {
  const dark = tone === 'dark';
  return (
    <div className={cn(align === 'center' ? 'text-center mx-auto' : 'text-left', 'mb-12', className)}>
      {eyebrow && (
        <p className={cn('text-xs font-bold uppercase tracking-widest mb-3', dark ? 'text-primary-300' : 'text-primary-700')}>
          {eyebrow}
        </p>
      )}
      <Heading
        id={id}
        className={cn(
          'font-display font-semibold mb-4',
          size === 'page' ? 'text-4xl md:text-5xl' : 'text-3xl md:text-4xl',
          dark ? 'text-white' : 'text-ink-900'
        )}
      >
        {title}
      </Heading>
      {subtitle && (
        <p className={cn('max-w-2xl leading-relaxed', align === 'center' && 'mx-auto', dark ? 'text-ink-200' : 'text-ink-500')}>
          {subtitle}
        </p>
      )}
      {children}
    </div>
  );
}
