import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';

const endpoint = import.meta.env.VITE_GOOGLE_SCRIPT_URL?.trim();
const configured = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint || '');
const inbox = 'spservicesgroupinc@gmail.com';
const TOPIC_EVENT = 'rr-topic';

const TOPICS = ['New website', 'Custom mobile app', 'AI automation or workflow', 'Free AI audit', 'Something else'] as const;

export function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'saved' | 'error'>('idle');
  const requestId = useRef('');
  const sending = status === 'sending';
  const [topic, setTopic] = useState<string>(() => {
    try {
      const remembered = sessionStorage.getItem(TOPIC_EVENT);
      if (remembered && (TOPICS as readonly string[]).includes(remembered)) return remembered;
    } catch { /* Storage disabled */ }
    return TOPICS[0];
  });

  // ServicesSection fires this when a visitor follows a service CTA in the same document.
  useEffect(() => {
    const apply = (event: Event) => {
      const value = (event as CustomEvent<string>).detail;
      if ((TOPICS as readonly string[]).includes(value)) setTopic(value);
    };
    window.addEventListener(TOPIC_EVENT, apply);
    return () => window.removeEventListener(TOPIC_EVENT, apply);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !configured) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (!String(fields.name).trim() || !String(fields.message).trim()) {
      setStatus('error');
      return;
    }
    // Fold the topic into the message so the existing Apps Script backend
    // (name/email/business/message columns) stays untouched.
    const message = `Topic: ${topic}\n\n${String(fields.message)}`.slice(0, 3000);
    setStatus('sending');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      requestId.current ||= crypto.randomUUID();
      const response = await fetch(endpoint, {
        method: 'POST', redirect: 'follow', credentials: 'omit',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...fields, message, requestId: requestId.current }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true || result.requestId !== requestId.current) {
        throw new Error('Unconfirmed inquiry');
      }
      form.reset();
      requestId.current = '';
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      clearTimeout(timeout);
    }
  }

  const field = 'mt-1.5 block w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-3 text-base font-normal text-[var(--text-heading)] focus:outline-2 focus:outline-[var(--brand-primary)]';
  return (
    <section id="contact" className="mx-auto grid max-w-5xl scroll-mt-16 gap-6 px-5 py-10 sm:py-16 md:grid-cols-[2fr_3fr] md:gap-14">
      <div>
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Let’s talk about your business.</h2>
        <p className="mt-3 text-sm leading-relaxed">Tell us what you need — a website, a mobile app, or automation — and we’ll come back with a straight answer.</p>
        <a className="mt-3 inline-block text-sm underline underline-offset-4" href={'mailto:' + inbox}>{inbox}</a>
        <p className="mt-3 text-sm">
          Prefer to talk it through first?{' '}
          <a className="font-semibold underline underline-offset-4 hover:opacity-80" href="#book">Book a free consultation</a>.
        </p>
      </div>
      <form onSubmit={submit} onInput={() => { requestId.current = ''; setStatus('idle'); }}>
        <fieldset disabled={sending} className="grid min-w-0 gap-4 text-sm font-semibold">
          <div className="grid gap-4 sm:grid-cols-2">
            <label>Name<input required name="name" autoComplete="name" maxLength={100} pattern=".*\S.*" className={field} /></label>
            <label>Email<input required type="email" name="email" autoComplete="email" maxLength={254} className={field} /></label>
          </div>
          <label>Business name <span className="font-normal">(optional)</span>
            <input name="business" autoComplete="organization" maxLength={150} className={field} />
          </label>
          <label>What’s this about?
            <select
              name="topic"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              autoComplete="off"
              className={field}
            >
              {TOPICS.map((choice) => (
                <option key={choice} value={choice}>{choice}</option>
              ))}
            </select>
          </label>
          <label>What do you need?
            <textarea required name="message" rows={4} maxLength={3000} className={field} />
          </label>
          <input hidden aria-hidden="true" name="website" tabIndex={-1} autoComplete="off" />
          <button type="submit" disabled={!configured || sending}
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-[#bd1839] px-6 text-white disabled:opacity-60 sm:justify-self-start">
            {sending ? 'Sending…' : 'Send message'} <ArrowRight size={17} />
          </button>
        </fieldset>
        <p className="mt-3 text-sm" role="status">
          {!configured && 'Online submissions are currently unavailable. Please email us directly.'}
          {status === 'saved' && 'Thank you. We received your inquiry.'}
          {status === 'error' && 'We couldn’t confirm receipt. Check your details and try again, or email us directly.'}
        </p>
      </form>
    </section>
  );
}

