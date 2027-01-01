interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

/* Typographic R² wordmark (matches the new logo: oversized crimson "R²",
   heavy near-black "DEVELOPMENT GROUP LLC.", gold architectural rule,
   italic uppercase descriptor line). */
const SIZES = {
  sm: {
    mark: 'text-[14px]',
    name: 'text-[10px]',
    sub: 'text-[6px] tracking-[0.1em]',
    rule: 'my-[2px] h-[2px]',
  },
  md: {
    mark: 'text-[22px]',
    name: 'text-[16px]',
    sub: 'text-[8.5px] tracking-[0.16em]',
    rule: 'my-[4px] h-[2.5px]',
  },
  lg: {
    mark: 'text-[29px]',
    name: 'text-[21px]',
    sub: 'text-[10.5px] tracking-[0.18em]',
    rule: 'my-[5px] h-[3px]',
  },
} as const;

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const s = SIZES[size];

  return (
    <span
      role="img"
      aria-label="R² Development Group LLC — Business and Software Development"
      className="inline-flex flex-col items-stretch select-none"
    >
      <span
        aria-hidden="true"
        className={`inline-flex items-baseline whitespace-nowrap font-black uppercase leading-none`}
      >
        <span className={`text-[var(--brand-primary)] tracking-[-0.04em] ${s.mark}`}>R</span>
        <span
          className={`text-[var(--brand-primary)] font-bold -translate-y-[0.42em] inline-block ${s.name}`}
        >
          2
        </span>
        <span className={`text-[var(--text-heading)] tracking-[0.005em] ${s.name}`}>
          &nbsp;Development Group LLC
        </span>
        <span className={`text-[var(--brand-primary)] ${s.name}`}>.</span>
      </span>
      <span aria-hidden="true" className={`block rounded-full bg-[var(--gold-rule)] ${s.rule}`} />
      <span
        aria-hidden="true"
        className={`whitespace-nowrap font-bold italic uppercase leading-none text-[var(--text-body)] ${s.sub}`}
      >
        Business and Software Development
      </span>
    </span>
  );
}
