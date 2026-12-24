import { useState } from 'react';
import { BRAND_ASSETS } from '../data/rrData';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'h-9 w-[168px]'
      : size === 'lg'
        ? 'h-14 w-[264px]'
        : 'h-11 w-[212px]';

  if (imageFailed) {
    return (
      <span className="inline-flex flex-col leading-none select-none">
        <span className="text-base font-extrabold tracking-tight text-[var(--text-heading)] whitespace-nowrap">
          <span className="italic text-[var(--brand-primary)] mr-1">RR</span>
          CONSULTING GROUP
          <span className="text-[var(--brand-primary)]">.</span>
        </span>
      </span>
    );
  }

  return (
    <span
      className={`rr-logo-adaptive relative inline-flex items-center overflow-hidden shrink-0 ${dims}`}
      aria-label="RR Consulting Group — Marketing and Business Development"
    >
      <img
        src={BRAND_ASSETS.logoPath}
        alt="RR Consulting Group — Marketing and Business Development"
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className="w-full h-full object-cover object-center scale-[1.28]"
      />
    </span>
  );
}
