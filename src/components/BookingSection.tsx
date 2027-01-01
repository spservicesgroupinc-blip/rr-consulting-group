import Scheduler from './scheduler/Scheduler';

export function BookingSection() {
  return (
    <section id="book" aria-labelledby="book-heading" className="scroll-mt-16 px-5 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-text)]">
            Free consultation
          </p>
          <h2 id="book-heading" className="mt-1.5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Talk it through with a real person.
          </h2>
          <p className="mt-3 text-[var(--text-body)]">
            Pick a time that suits you and we’ll call or video chat — we’ll look at your business together, answer your
            questions, and map out what a new website, app or AI automation could do for you. No pressure, no obligation.
          </p>
        </div>
        <div className="mt-8">
          <Scheduler />
        </div>
      </div>
    </section>
  );
}
