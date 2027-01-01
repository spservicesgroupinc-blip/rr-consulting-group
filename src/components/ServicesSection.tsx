import { ArrowRight, Check, Globe, Smartphone, Workflow, type LucideIcon } from 'lucide-react';

export const TOPIC_EVENT = 'rr-topic';

/** Remember which service the visitor is asking about; ContactForm picks it up. */
export function requestTopic(topic: string) {
  try {
    sessionStorage.setItem(TOPIC_EVENT, topic);
  } catch { /* Storage disabled — form default applies */ }
  // Same-document case: the form is already mounted when the anchor scrolls.
  window.dispatchEvent(new CustomEvent(TOPIC_EVENT, { detail: topic }));
}

function rememberTopic(topic?: string) {
  if (topic) requestTopic(topic);
}

interface Service {
  id: string;
  icon: LucideIcon;
  price: string;
  title: string;
  desc: string;
  features: string[];
  cta: { label: string; href: string; topic?: string };
}

const SERVICES: Service[] = [
  {
    id: 'websites',
    icon: Globe,
    price: 'From $250',
    title: 'Websites',
    desc: 'A sharp site that turns visitors into booked jobs — live on your own domain in days, not months.',
    features: ['Landing or multi-page builds', 'Online booking & Google Business Profile', 'You own the site — no subscription'],
    cta: { label: 'Start with a website', href: '#book' },
  },
  {
    id: 'apps',
    icon: Smartphone,
    price: 'Custom quote',
    title: 'Custom mobile apps',
    desc: 'Your business in your customer’s pocket — built around how you actually work, not the other way round.',
    features: ['iOS & Android from one build', 'Booking, orders & push notifications', 'Owner tools: schedules, stats, messages'],
    cta: { label: 'Ask about an app', href: '#contact', topic: 'Custom mobile app' },
  },
  {
    id: 'ai',
    icon: Workflow,
    price: 'Custom quote',
    title: 'AI automations & workflows',
    desc: 'The busywork that eats your day — quoting, scheduling, follow-ups — handled while you sleep.',
    features: ['24/7 lead follow-up & reminders', 'Quotes, invoices & paperwork flows', 'Reports that write themselves'],
    cta: { label: 'Automate the busywork', href: '#contact', topic: 'AI automation or workflow' },
  },
];

const link =
  'inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]';

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-heading" className="scroll-mt-16 border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-text)]">
            What we build
          </p>
          <h2 id="services-heading" className="mt-1.5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            More than a website.
          </h2>
          <p className="mt-3 text-[var(--text-body)]">
            Whatever your business needs next — a sharper web presence, its own mobile app, or automation
            that gives you your hours back.
          </p>
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0">
          {SERVICES.map((service) => (
            <article
              key={service.id}
              className="md:border-l md:border-[var(--border-hairline)] md:px-10 md:first:border-l-0 md:first:pl-0 md:last:pr-0"
            >
              <service.icon aria-hidden="true" size={22} strokeWidth={1.75} className="text-[var(--gold-text)]" />
              <h3 className="mt-3 font-display text-lg font-bold tracking-tight">{service.title}</h3>
              <p className={`mt-0.5 text-xs font-semibold ${service.id === 'websites' ? 'text-[var(--gold-text)]' : 'text-[var(--text-muted)]'}`}>
                {service.price}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-body)]">{service.desc}</p>
              <ul className="mt-4 grid gap-2 text-sm text-[var(--text-body)]">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-[var(--status-success)]" />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href={service.cta.href}
                onClick={() => rememberTopic(service.cta.topic)}
                className={`${link} mt-5`}
              >
                {service.cta.label} <ArrowRight size={16} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>

        <div className="mt-12 grid gap-6 border-t border-[var(--border-hairline)] pt-10 md:grid-cols-[3fr_2fr] md:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary)]">
              Free AI audit
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Where could AI earn its keep in your business?
            </h3>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-[var(--text-body)]">
              We walk through how you run — quoting, scheduling, follow-ups, paperwork — and hand you a
              plain-English map of where AI could save hours or win customers. Free, whether you build
              with us or not.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <a
              href="#contact"
              onClick={() => rememberTopic('Free AI audit')}
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
            >
              Request your free audit <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a
              href="#book"
              className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4 hover:opacity-80"
            >
              or talk it through first
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
