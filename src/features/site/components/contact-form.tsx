import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { AlertCircle, Check, Loader2, Send } from 'lucide-react';
import { db, isBackendConfigured } from '@/features/auth/integrations/autobase/client';
import { cn } from '@/features/core/lib/utils';

const emptyValues = { name: '', email: '', message: '' };
const minMessageLength = 20;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Field = keyof typeof emptyValues;
type FieldErrors = Partial<Record<Field, string>>;

interface ContactPayload {
  name: string;
  email: string;
  message: string;
}

/**
 * Fire-and-forget owner notification. The message is already saved by the time
 * this runs, so any notification problem is swallowed: it must never turn a
 * stored message into a failure for the visitor.
 */
function notifyOwner(payload: ContactPayload) {
  try {
    void db.functions.invoke('notify-contact', { body: payload }).catch(() => undefined);
  } catch {
    // A notification must never affect the visitor's confirmation.
  }
}

async function sendMessage(payload: ContactPayload) {
  if (!isBackendConfigured) throw new Error('The message service is not configured.');

  const { error } = await db.from('contact_messages').insert({
    name: payload.name,
    email: payload.email,
    message: payload.message,
  });

  if (error) throw new Error(error.message);

  notifyOwner(payload);
}

const inputClass = (invalid: boolean) =>
  cn(
    'w-full rounded-xs border bg-background px-3.5 py-2.5 text-[0.92rem] text-foreground placeholder:text-muted-foreground/50',
    invalid
      ? 'border-destructive/60 focus:border-destructive'
      : 'border-input focus:border-primary',
  );

export function ContactForm() {
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [honeypot, setHoneypot] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const submitLock = useRef(false);
  const mutation = useMutation({ mutationFn: sendMessage });

  useEffect(() => {
    if (sentTo !== null) successRef.current?.focus();
  }, [sentTo]);

  const setField = (field: Field, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: undefined }));
    if (mutation.isError) mutation.reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitLock.current || mutation.isPending) return;

    const payload: ContactPayload = {
      name: values.name.trim(),
      email: values.email.trim(),
      message: values.message.trim(),
    };

    const nextErrors: FieldErrors = {};
    if (payload.name.length < 2) nextErrors.name = 'Please add your name.';
    if (!emailPattern.test(payload.email)) nextErrors.email = 'Enter an address I can reply to.';
    if (payload.message.length < minMessageLength) {
      nextErrors.message = `A little more detail, please (${payload.message.length}/${minMessageLength}).`;
    }

    setErrors(nextErrors);
    const firstInvalid = (['name', 'email', 'message'] as Field[]).find(
      (field) => nextErrors[field],
    );
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    if (honeypot) {
      setSentTo(payload.name.split(' ')[0]);
      return;
    }

    submitLock.current = true;
    mutation.mutate(payload, {
      onSuccess: () => {
        setSentTo(payload.name.split(' ')[0]);
        setValues(emptyValues);
      },
      onError: () => {
        submitLock.current = false;
      },
    });
  };

  if (sentTo !== null) {
    return (
      <div
        ref={successRef}
        role="status"
        tabIndex={-1}
        data-testid="contact-form-success"
        className="flex h-full flex-col justify-center rounded-md border border-accent/30 bg-accent/5 p-7 focus:outline-hidden sm:p-8"
      >
        <span className="grid size-10 place-items-center rounded-full border border-accent/40 bg-accent/10 text-accent">
          <Check className="size-5" aria-hidden="true" />
        </span>
        <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-foreground">
          Message sent{sentTo ? `, ${sentTo}` : ''}.
        </h3>
        <p className="mt-2 max-w-sm text-[0.9rem] leading-relaxed text-muted-foreground">
          It&apos;s saved and on its way to me. I reply within two working days.
        </p>
        <button
          type="button"
          onClick={() => {
            submitLock.current = false;
            setSentTo(null);
          }}
          data-testid="contact-form-send-another"
          className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-border px-4 py-2 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
        >
          Send another message
        </button>
      </div>
    );
  }

  const messageLength = values.message.trim().length;

  return (
    <form
      data-testid="contact-form"
      onSubmit={handleSubmit}
      noValidate
      className="grid content-start gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
    >
      <div>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <label
            htmlFor="contact-name"
            className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground"
          >
            Name
          </label>
          {errors.name ? (
            <span id="contact-name-error" className="font-mono text-[0.6rem] text-destructive">
              {errors.name}
            </span>
          ) : null}
        </div>
        <input
          id="contact-name"
          name="name"
          type="text"
          maxLength={120}
          autoComplete="name"
          placeholder="Your name"
          value={values.name}
          onChange={(event) => setField('name', event.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'contact-name-error' : undefined}
          data-testid="contact-form-name"
          className={inputClass(Boolean(errors.name))}
        />
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <label
            htmlFor="contact-email"
            className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground"
          >
            Email
          </label>
          {errors.email ? (
            <span id="contact-email-error" className="font-mono text-[0.6rem] text-destructive">
              {errors.email}
            </span>
          ) : null}
        </div>
        <input
          id="contact-email"
          name="email"
          type="email"
          maxLength={254}
          autoComplete="email"
          placeholder="you@company.com"
          value={values.email}
          onChange={(event) => setField('email', event.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'contact-email-error' : undefined}
          data-testid="contact-form-email"
          className={inputClass(Boolean(errors.email))}
        />
      </div>

      <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <label
            htmlFor="contact-message"
            className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground"
          >
            Message
          </label>
          {errors.message ? (
            <span
              id="contact-message-error"
              role="alert"
              className="font-mono text-[0.6rem] text-destructive"
            >
              {errors.message}
            </span>
          ) : (
            <span className="font-mono text-[0.6rem] text-muted-foreground">
              {messageLength}/{minMessageLength} min
            </span>
          )}
        </div>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          maxLength={4000}
          placeholder="What are you building, and what's stuck?"
          value={values.message}
          onChange={(event) => setField('message', event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          data-testid="contact-form-message"
          className={cn(inputClass(Boolean(errors.message)), 'resize-y')}
        />
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      {mutation.isError ? (
        <div
          role="alert"
          data-testid="contact-form-error"
          className="flex items-start gap-2.5 rounded-xs border border-destructive/40 bg-destructive/10 px-3.5 py-3 text-[0.82rem] leading-relaxed text-destructive sm:col-span-2 lg:col-span-1 xl:col-span-2"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {isBackendConfigured
              ? 'That didn’t go through. Check your connection and try again — your message is still here.'
              : 'Messages can’t be sent right now. Please email me directly instead.'}
          </span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2 lg:col-span-1 xl:col-span-2">
        <p className="font-mono text-[0.65rem] leading-relaxed text-muted-foreground">
          no newsletter, no CRM — just me.
        </p>
        <button
          type="submit"
          disabled={mutation.isPending}
          aria-busy={mutation.isPending}
          data-testid="contact-form-submit"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mutation.isPending ? (
            <>
              Sending
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            </>
          ) : (
            <>
              Send message
              <Send className="size-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
