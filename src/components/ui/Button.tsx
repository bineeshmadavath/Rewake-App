import React from 'react';
import { Link } from 'react-router-dom';
import { Loader2, type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'dark' | 'ghost' | 'inverse' | 'frosted';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'group inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition-all ' +
  'active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary-700 text-white hover:bg-primary-800 shadow-lg shadow-primary-200',
  secondary: 'bg-white border border-ink-200 text-ink-800 hover:border-primary-400 hover:text-primary-800',
  dark: 'bg-ink-900 text-white hover:bg-ink-800',
  ghost: 'text-ink-500 hover:text-ink-900 hover:bg-ink-50',
  inverse: 'bg-white text-primary-800 hover:bg-primary-50 shadow-lg',
  frosted: 'bg-white/15 text-white border border-white/30 backdrop-blur-md hover:bg-white/25',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
};

const iconSizes: Record<ButtonSize, string> = { sm: 'h-4 w-4', md: 'h-4 w-4', lg: 'h-5 w-5' };

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  loading?: boolean;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  className?: string;
  children?: React.ReactNode;
}

type AsButton = CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement> & { to?: never; href?: never };
type AsLink = CommonProps & { to: string; href?: never; onClick?: React.MouseEventHandler; 'aria-label'?: string; title?: string };
type AsAnchor = CommonProps & React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; to?: never };

export type ButtonProps = AsButton | AsLink | AsAnchor;

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  block,
  className,
}: Pick<CommonProps, 'variant' | 'size' | 'block' | 'className'> = {}) {
  return cn(base, variants[variant], sizes[size], block && 'w-full', className);
}

export default function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', block, loading, icon: Icon, iconRight: IconRight, className, children, ...rest } = props;
  const classes = buttonStyles({ variant, size, block, className });
  const iconClass = iconSizes[size];

  const content = (
    <>
      {loading ? (
        <Loader2 className={cn(iconClass, 'animate-spin')} aria-hidden="true" />
      ) : (
        Icon && <Icon className={iconClass} aria-hidden="true" />
      )}
      {children}
      {IconRight && !loading && (
        <IconRight className={cn(iconClass, 'group-hover:translate-x-1 transition-transform')} aria-hidden="true" />
      )}
    </>
  );

  if ('to' in rest && rest.to !== undefined) {
    const { to, ...linkRest } = rest as AsLink;
    return (
      <Link to={to} className={classes} {...linkRest}>
        {content}
      </Link>
    );
  }

  if ('href' in rest && rest.href !== undefined) {
    return (
      <a className={classes} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </a>
    );
  }

  const buttonRest = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      type={buttonRest.type ?? 'button'}
      className={classes}
      aria-busy={loading || undefined}
      {...buttonRest}
      disabled={buttonRest.disabled || loading}
    >
      {content}
    </button>
  );
}
