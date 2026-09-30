import React from 'react';
import { Home, Info, Users, CalendarPlus, Phone as PhoneIcon, Signal, Wifi, BatteryFull, type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import Logo from '../Logo';

/*
 * Mockup primitives for a ~15rem-wide phone screen. They mirror the production
 * UI kit's tokens (colours, radii, weights) at roughly 60% scale; the pixel
 * font sizes below exist only because the real type scale bottoms out at 12px.
 */

interface PhoneProps {
  children: React.ReactNode;
  className?: string;
  label?: string;
  nav?: 'home' | 'book' | 'physios' | false;
  bare?: boolean;
}

export default function Phone({ children, className, label, nav = false, bare }: PhoneProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn('relative w-60 shrink-0 rounded-4xl bg-ink-900 p-1.5 shadow-2xl shadow-ink-900/30', className)}
    >
      <div className="relative flex flex-col h-[31rem] rounded-4xl overflow-hidden bg-paper">
        <div className="flex items-center justify-between px-5 pt-2.5 pb-1 text-[9px] font-bold text-ink-900" aria-hidden="true">
          <span>9:41</span>
          <span className="absolute left-1/2 -translate-x-1/2 top-2 h-4 w-16 rounded-full bg-ink-900" />
          <span className="flex items-center gap-0.5">
            <Signal className="h-2.5 w-2.5" />
            <Wifi className="h-2.5 w-2.5" />
            <BatteryFull className="h-3 w-3" />
          </span>
        </div>
        {!bare && <MiniHeader />}
        <div className="flex-1 min-h-0 overflow-hidden px-3 pb-2" aria-hidden="true">
          {children}
        </div>
        {nav && <MiniNav active={nav} />}
      </div>
    </div>
  );
}

function MiniHeader() {
  return (
    <div className="flex items-center justify-between px-3 py-1.5 border-b border-ink-100 bg-paper" aria-hidden="true">
      <span className="flex items-center gap-1">
        <Logo className="h-4 w-4" />
        <span className="text-[10px] font-extrabold tracking-tight text-ink-900">REWAKE</span>
      </span>
      <MiniBtn size="xs" icon={CalendarPlus}>Book Now</MiniBtn>
    </div>
  );
}

function MiniNav({ active }: { active: 'home' | 'book' | 'physios' }) {
  const items: { key: string; label: string; icon: LucideIcon; primary?: boolean }[] = [
    { key: 'home', label: 'Home', icon: Home },
    { key: 'about', label: 'About', icon: Info },
    { key: 'book', label: 'Book', icon: CalendarPlus, primary: true },
    { key: 'physios', label: 'Physios', icon: Users },
    { key: 'contact', label: 'Contact', icon: PhoneIcon },
  ];
  return (
    <div className="flex justify-around items-end h-11 bg-white border-t border-ink-100 pb-1" aria-hidden="true">
      {items.map(({ key, label, icon: Icon, primary }) =>
        primary ? (
          <span key={key} className="flex flex-col items-center -mt-3">
            <span className="h-8 w-8 rounded-full bg-primary-700 text-white flex items-center justify-center shadow-lg shadow-primary-300/50">
              <Icon className="h-4 w-4" />
            </span>
            <span className="text-[7px] font-bold text-primary-800 mt-0.5">{label}</span>
          </span>
        ) : (
          <span key={key} className={cn('flex flex-col items-center gap-0.5', active === key ? 'text-primary-800' : 'text-ink-400')}>
            <Icon className="h-3.5 w-3.5" />
            <span className="text-[7px] font-semibold">{label}</span>
          </span>
        )
      )}
    </div>
  );
}

export function MiniLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('text-[7px] font-bold uppercase tracking-widest text-primary-700 mb-1', className)}>{children}</p>;
}

export function MiniCard({
  children,
  className,
  tone = 'surface',
}: {
  children: React.ReactNode;
  className?: string;
  tone?: 'surface' | 'soft' | 'tint' | 'selected';
}) {
  const tones = {
    surface: 'bg-white border border-ink-100',
    soft: 'bg-paper border border-ink-100',
    tint: 'bg-primary-50 border border-primary-100',
    selected: 'bg-primary-50 border-2 border-primary-600',
  };
  return <div className={cn('rounded-xl p-2', tones[tone], className)}>{children}</div>;
}

export function MiniBtn({
  children,
  variant = 'primary',
  size = 'sm',
  block,
  icon: Icon,
  className,
}: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'xs' | 'sm';
  block?: boolean;
  icon?: LucideIcon;
  className?: string;
}) {
  const variants = {
    primary: 'bg-primary-700 text-white shadow-md shadow-primary-200',
    secondary: 'bg-white border border-ink-200 text-ink-800',
    ghost: 'text-ink-500',
  };
  const sizes = { xs: 'px-2 py-1 text-[7px] gap-0.5', sm: 'px-3 py-1.5 text-[9px] gap-1' };
  return (
    <span className={cn('inline-flex items-center justify-center rounded-full font-bold whitespace-nowrap', variants[variant], sizes[size], block && 'w-full', className)}>
      {Icon && <Icon className={size === 'xs' ? 'h-2 w-2' : 'h-2.5 w-2.5'} />}
      {children}
    </span>
  );
}

export function MiniPill({
  children,
  tone = 'brand',
  className,
}: {
  children: React.ReactNode;
  tone?: 'brand' | 'success' | 'neutral' | 'inverse';
  className?: string;
}) {
  const tones = {
    brand: 'bg-primary-50 text-primary-800',
    success: 'bg-success-50 text-success-700',
    neutral: 'bg-ink-100 text-ink-500',
    inverse: 'bg-white/20 text-white',
  };
  return <span className={cn('inline-block rounded-full px-1.5 py-0.5 text-[6px] font-bold uppercase tracking-wider', tones[tone], className)}>{children}</span>;
}

export function MiniBadge({ icon: Icon, tone = 'brand', className }: { icon: LucideIcon; tone?: 'brand' | 'solid' | 'dark'; className?: string }) {
  const tones = {
    brand: 'bg-primary-50 text-primary-700',
    solid: 'bg-primary-700 text-white',
    dark: 'bg-ink-800 text-white',
  };
  return (
    <span className={cn('inline-flex h-5 w-5 items-center justify-center rounded-xl shrink-0', tones[tone], className)}>
      <Icon className="h-2.5 w-2.5" />
    </span>
  );
}
