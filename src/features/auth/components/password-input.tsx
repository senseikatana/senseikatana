import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { adminInputClass } from '@/features/auth/components/ui';
import { cn } from '@/features/core/lib/utils';

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  invalid?: boolean;
  describedBy?: string;
  testId?: string;
  disabled?: boolean;
}

/** Password input with a show/hide toggle, shared by every auth form. */
export function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
  invalid = false,
  describedBy,
  testId,
  disabled,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={id}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        data-testid={testId}
        disabled={disabled}
        className={cn(adminInputClass(invalid), 'pr-11')}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
      >
        {visible ? (
          <EyeOff className="size-4" aria-hidden="true" />
        ) : (
          <Eye className="size-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
