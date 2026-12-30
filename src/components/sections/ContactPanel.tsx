'use client';

import { useState } from 'react';
import Button from '@components/ui/Button';
import CopyButton from '@components/ui/CopyButton';
import { site } from '@content/site';
import { useEmail } from '@lib/useEmail';

type FormState = { name: string; email: string; message: string };
type Status = 'idle' | 'sent';

const EMPTY: FormState = { name: '', email: '', message: '' };

const ROW = 'grid gap-x-md gap-y-2xs border-b border-rule py-md sm:grid-cols-[6rem_minmax(0,1fr)]';

export default function ContactPanel() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FormState>(EMPTY);
  const [status, setStatus] = useState<Status>('idle');
  const email = useEmail();

  const validate = () => {
    const next: FormState = { ...EMPTY };
    if (!form.name.trim()) next.name = 'Name is required';
    if (!form.email.trim()) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address';
    if (!form.message.trim()) next.message = 'Message is required';
    else if (form.message.trim().length < 10) next.message = 'Message should be at least 10 characters';
    setErrors(next);
    return next;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormState]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Static export, so there is no backend: hand the message to the visitor's mail client
  // instead of pretending to send it.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = validate();
    const firstInvalid = (Object.keys(next) as (keyof FormState)[]).find((field) => next[field]);
    if (firstInvalid) {
      // Move focus to the first problem; its error text is tied to the field above.
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    const subject = encodeURIComponent(`Portfolio message from ${form.name.trim()}`);
    const body = encodeURIComponent(`${form.message.trim()}\n\n${form.name.trim()} <${form.email.trim()}>`);
    // Assembled again here, in case the form is sent before useEmail's effect has run:
    // a mailto with nobody on it would open an empty message.
    const recipient = email || [site.emailUser, site.emailHost].join('@');
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    setStatus('sent');
    window.setTimeout(() => setStatus('idle'), 4000);
  };

  const inputClass = (field: keyof FormState) =>
    `min-h-[48px] w-full rounded border bg-sheet px-md py-xs text-ink ${
      errors[field] ? 'border-error' : 'border-muted'
    }`;

  /** Ties a field to its error text, so screen readers read them together. */
  const errorProps = (field: keyof FormState) =>
    errors[field] ? { 'aria-invalid': true, 'aria-describedby': `${field}-error` } : {};

  /** One labelled field and, when it fails validation, its error. */
  const field = (name: keyof FormState, label: string, control: React.ReactNode) => (
    <div>
      <label htmlFor={name} className="mb-2xs block text-sm text-muted">
        {label}
      </label>
      {control}
      {errors[name] && (
        <p id={`${name}-error`} className="mt-2xs text-sm text-error">
          {errors[name]}
        </p>
      )}
    </div>
  );

  const shared = (name: keyof FormState) => ({
    value: form[name],
    className: inputClass(name),
    ...errorProps(name),
  });

  return (
    <section
      id="contact"
      data-testid="section-contact"
      className="section border-t-bar border-rule-2"
      aria-labelledby="contact-title"
    >
      <div className="wrap grid gap-2xl lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <h2 id="contact-title">Your serve</h2>
          <dl className="mt-xl border-t-bar border-rule-2">
            <div className={ROW}>
              <dt className="text-sm text-muted">Email</dt>
              <dd className="flex flex-wrap items-center gap-md">
                {email ? (
                  <>
                    <a href={`mailto:${email}`} className="link target">
                      {email}
                    </a>
                    <CopyButton value={email} label="Copy email address" />
                  </>
                ) : (
                  <span className="text-muted">Shown when scripts run. LinkedIn works too.</span>
                )}
              </dd>
            </div>
            <div className={ROW}>
              <dt className="text-sm text-muted">LinkedIn</dt>
              <dd>
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link target">
                  {site.linkedin.replace(/^https?:\/\//, '')}
                </a>
              </dd>
            </div>
            <div className={ROW}>
              <dt className="text-sm text-muted">Location</dt>
              <dd>{site.location}</dd>
            </div>
          </dl>
        </div>

        <form onSubmit={handleSubmit} className="min-w-0 space-y-md lg:col-span-6" noValidate>
          {field(
            'name',
            'Name',
            <input id="name" name="name" type="text" autoComplete="name" onChange={handleChange} {...shared('name')} />
          )}
          {field(
            'email',
            'Email',
            <input id="email" name="email" type="email" autoComplete="email" onChange={handleChange} {...shared('email')} />
          )}
          {field(
            'message',
            'Message',
            <textarea id="message" name="message" rows={5} onChange={handleChange} {...shared('message')} />
          )}
          {/* Off until the address is assembled: before that (or without script) a submit
              would put the message in the address bar instead of a mail app. */}
          <Button type="submit" className="w-full" disabled={!email}>
            {status === 'sent' ? 'Opening your mail app…' : 'Send message'}
          </Button>
          <p className="text-sm text-muted">Opens in your default mail app.</p>
        </form>
      </div>
    </section>
  );
}
