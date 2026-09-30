import React from 'react';
import { AlertCircle, type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export const fieldStyles = (error?: boolean) =>
  cn(
    'w-full px-4 py-3 rounded-xl border bg-white text-ink-900 placeholder:text-ink-400 outline-none transition-all',
    'focus:ring-2 focus:border-transparent',
    error ? 'border-danger-600 focus:ring-danger-600' : 'border-ink-200 focus:ring-primary-500'
  );

interface FieldShellProps {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

function FieldShell({ id, label, optional, error, hint, children }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold text-ink-700 mb-2">
        {label}
        {optional && <span className="font-normal text-ink-400"> (optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm font-semibold text-danger-700 flex items-center gap-1.5">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && <p id={`${id}-hint`} className="mt-2 text-xs text-ink-400">{hint}</p>
      )}
    </div>
  );
}

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  icon?: LucideIcon;
  optional?: boolean;
  error?: string;
  hint?: string;
}

export function TextField({ id, label, icon: Icon, optional, error, hint, className, ...rest }: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} optional={optional} error={error} hint={hint}>
      <div className="relative">
        {Icon && <Icon className="absolute left-4 top-3.5 h-5 w-5 text-ink-300 pointer-events-none" aria-hidden="true" />}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={cn(fieldStyles(!!error), Icon && 'pl-12', className)}
          {...rest}
        />
      </div>
    </FieldShell>
  );
}

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: string;
}

export function TextArea({ id, label, optional, error, hint, className, rows = 3, ...rest }: TextAreaProps) {
  return (
    <FieldShell id={id} label={label} optional={optional} error={error} hint={hint}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(fieldStyles(!!error), className)}
        {...rest}
      />
    </FieldShell>
  );
}
