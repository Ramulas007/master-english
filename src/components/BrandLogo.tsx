import * as React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export function BrandLogo({ variant = 'light', className = 'h-9' }: BrandLogoProps) {
  const src = variant === 'dark' ? '/logo-dark.png?v=2' : '/logo.png?v=2';
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Master English"
      className={`w-auto object-contain select-none ${className}`}
    />
  );
}
