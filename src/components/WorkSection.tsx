import { ArrowRight, ArrowUpRight } from 'lucide-react';

interface ClientWork {
  name: string;
  blurb: string;
  href: string;
  logo: string;
  /** Rendered logo needs an ivory pad to stay legible in both themes. */
  plinth?: boolean;
}

/** Real businesses, real live sites. Logos are their own official artwork. */
const CLIENTS: ClientWork[] = [
  {
    name: 'Draft & Control Foam Insulation',
    blurb: 'Spray foam insulation · Monticello, IN',
    href: 'https://draftandcontrolfoam.vercel.app/',
    logo: '/clients/draft-control-foam.webp',
  },
  {
    name: 'Wild Honey Spa',
    blurb: 'Facials & advanced skincare · Garrett, IN',
    href: 'https://wild-honey-spa-gb5b.vercel.app/',
    logo: '/clients/wild-honey-mark.png',
    plinth: true,
  },
  {
    name: 'Timmy’s Pizza & BBQ',
    blurb: 'Hickory-smoked BBQ & scratch pizza · Garrett, IN',
    href: 'https://timmyspizza.vercel.app/',
    logo: '/clients/timmys-pizza-bbq.png',
  },
  {
    name: 'RFE Foam Equipment',
    blurb: 'Spray foam equipment, training & support',
    href: 'https://www.rfefoamequipment.com/',
    logo: '/clients/rfe-foam-equipment.webp',
  },
  {
    name: 'One Sixteen Hair Salon',
    blurb: 'Hair salon · downtown Garrett, IN',
    href: 'https://116hair.vercel.app/',
    logo: '/clients/one-sixteen-hair.svg',
  },
];

export function WorkSection() {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="scroll-mt-16 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
    >
      <div className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-text)]">
            Our work
          </p>
          <h2 id="work-heading" className="mt-1.5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Businesses we’ve helped.
          </h2>
          <p className="mt-3 text-[var(--text-body)]">
            Real sites, live right now — insulation crews, spas, salons and pizza ovens. Each one built
            to turn visitors into booked jobs.
          </p>
        </div>

        {/* Hairline lattice: rows on mobile, ruled columns from sm up. Open cells, no cards. */}
        <div className="mt-10 grid sm:border-t sm:border-l sm:border-[var(--border-hairline)] sm:grid-cols-2 lg:grid-cols-3">
          {CLIENTS.map((client) => (
            <a
              key={client.href}
              href={client.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-44 flex-col items-center justify-center gap-1.5 border-b border-[var(--border-hairline)] px-6 py-9 text-center transition-colors duration-300 [transition-timing-function:var(--ease-snappy)] hover:bg-[var(--bg-canvas)] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--brand-primary)] sm:border-l sm:p-8 sm:[&:nth-child(2n+1)]:border-l-0 lg:p-10 lg:[&:nth-child(2n+1)]:border-l lg:[&:nth-child(3n+1)]:border-l-0 motion-reduce:transition-none"
            >
              <img
                src={client.logo}
                alt=""
                loading="lazy"
                decoding="async"
                className={`h-14 w-auto max-w-[78%] rounded-lg object-contain opacity-75 transition-[transform,opacity] duration-500 [transition-timing-function:var(--ease-spring)] motion-reduce:transition-none sm:h-16 group-hover:-translate-y-1 group-hover:opacity-100 ${
                  client.plinth ? 'bg-[var(--logo-plinth-wh)] px-4 py-2.5' : ''
                }`}
              />
              <span className="mt-2 font-display text-base font-bold tracking-tight text-[var(--text-heading)] transition-colors duration-150 group-hover:text-[var(--brand-primary)]">
                {client.name}
              </span>
              <span className="text-xs text-[var(--text-muted)]">{client.blurb}</span>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold-text)]">
                Visit site
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="-translate-x-0.5 translate-y-0.5 opacity-0 transition-[transform,opacity] duration-300 [transition-timing-function:var(--ease-spring)] motion-reduce:transition-none group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                />
              </span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ))}

          <div className="flex min-h-44 flex-col justify-center gap-1.5 border-b border-[var(--border-hairline)] px-6 py-9 sm:border-l sm:p-8 sm:[&:nth-child(2n+1)]:border-l-0 lg:p-10 lg:[&:nth-child(2n+1)]:border-l lg:[&:nth-child(3n+1)]:border-l-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary)]">
              Your business next
            </p>
            <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--text-heading)]">
              Join them.
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-body)]">
              Tell us what you’re building and we’ll map the fastest route there.
            </p>
            <a
              href="#book"
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-[var(--brand-primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
            >
              Book a free consultation <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
