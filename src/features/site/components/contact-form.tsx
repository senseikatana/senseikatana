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

const inputClass = (invalid: boolean) => cn('input', invalid && 'input--invalid');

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
        className="form-success focus-none"
      >
        <span className="form-success__icon">
          <Check className="icon--lg" aria-hidden="true" />
        </span>
        <h3 className="form-success__title">Message sent{sentTo ? `, ${sentTo}` : ''}.</h3>
        <p className="form-success__desc">
          It&apos;s saved and on its way to me. I reply within two working days.
        </p>
        <button
          type="button"
          onClick={() => {
            submitLock.current = false;
            setSentTo(null);
          }}
          data-testid="contact-form-send-another"
          className="btn btn--mono form-success__action"
        >
          Send another message
        </button>
      </div>
    );
  }

  const messageLength = values.message.trim().length;

  return (
    <form data-testid="contact-form" onSubmit={handleSubmit} noValidate className="contact-form">
      <div className="field">
        <div className="field__head">
          <label htmlFor="contact-name" className="field__label">
            Name
          </label>
          {errors.name ? (
            <span id="contact-name-error" className="field__error">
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

      <div className="field">
        <div className="field__head">
          <label htmlFor="contact-email" className="field__label">
            Email
          </label>
          {errors.email ? (
            <span id="contact-email-error" className="field__error">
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

      <div className="field contact-form__field--wide">
        <div className="field__head">
          <label htmlFor="contact-message" className="field__label">
            Message
          </label>
          {errors.message ? (
            <span id="contact-message-error" role="alert" className="field__error">
              {errors.message}
            </span>
          ) : (
            <span className="field__counter">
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
          className={cn('input input--textarea', errors.message && 'input--invalid')}
        />
      </div>

      <div className="form-honeypot" aria-hidden="true">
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
        <div role="alert" data-testid="contact-form-error" className="contact-form__error">
          <AlertCircle className="icon contact-form__error-icon" aria-hidden="true" />
          <span>
            {isBackendConfigured
              ? 'That didn’t go through. Check your connection and try again — your message is still here.'
              : 'Messages can’t be sent right now. Please email me directly instead.'}
          </span>
        </div>
      ) : null}

      <div className="contact-form__footer">
        <p className="contact-form__hint">no newsletter, no CRM — just me.</p>
        <button
          type="submit"
          disabled={mutation.isPending}
          aria-busy={mutation.isPending}
          data-testid="contact-form-submit"
          className="btn btn--solid contact-form__submit"
        >
          {mutation.isPending ? (
            <>
              Sending
              <Loader2 className="icon animate-spin" aria-hidden="true" />
            </>
          ) : (
            <>
              Send message
              <Send className="icon" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
