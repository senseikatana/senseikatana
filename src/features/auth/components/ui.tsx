import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { cn } from '@/features/core/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary:
    'border border-border bg-surface text-foreground hover:border-primary/40 hover:text-primary',
  ghost: 'text-muted-foreground hover:bg-surface-2 hover:text-foreground',
  danger: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
};

interface AdminButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
}

export function AdminButton({
  variant = 'primary',
  loading = false,
  className,
  children,
  disabled,
  ...props
}: AdminButtonProps) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
        BUTTON_VARIANTS[variant],
        className,
      )}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

interface AdminIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export function AdminIconButton({ label, className, children, ...props }: AdminIconButtonProps) {
  return (
    <button
      type="button"
      {...props}
      aria-label={label}
      title={label}
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('size-5 animate-spin', className)} aria-hidden="true" />;
}

interface NoticeProps {
  tone?: 'success' | 'error';
  children: ReactNode;
  className?: string;
}

export function Notice({ tone = 'success', children, className }: NoticeProps) {
  const Icon = tone === 'error' ? AlertCircle : CheckCircle2;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-xs border px-3.5 py-3 text-[0.82rem] leading-relaxed',
        tone === 'error'
          ? 'border-destructive/40 bg-destructive/10 text-destructive'
          : 'border-accent/40 bg-accent/6 text-accent',
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

export const adminInputClass = (invalid = false) =>
  cn(
    'w-full rounded-xs border bg-background px-3.5 py-2.5 text-[0.92rem] text-foreground placeholder:text-muted-foreground/50 focus:border-primary',
    invalid ? 'border-destructive/60 focus:border-destructive' : 'border-input',
  );

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

export function Field({ id, label, error, hint, className, children }: FieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label
          htmlFor={id}
          className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground"
        >
          {label}
        </label>
        {error ? (
          <span id={`${id}-error`} className="text-right font-mono text-[0.6rem] text-destructive">
            {error}
          </span>
        ) : null}
      </div>
      {children}
      {hint && !error ? (
        <p className="text-[0.72rem] leading-relaxed text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
