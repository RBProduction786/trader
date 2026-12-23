import React, { useState } from 'react';

interface BrandLogoProps {
  logoUrl?: string;
  brandName?: string;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoUrl,
  brandName = 'HASHIM TRADERS',
  variant = 'light',
  size = 'md',
}) => {
  const [failed, setFailed] = useState(false);

  const imgHeight = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-9';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';
  const textColor = variant === 'dark' ? 'text-white' : 'text-slate-950';

  if (logoUrl && !failed) {
    return (
      <img
        src={logoUrl}
        alt={brandName}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${imgHeight} w-auto max-w-[200px] object-contain block shrink-0`}
      />
    );
  }

  return (
    <span
      className={`font-display font-bold tracking-tight ${textSize} ${textColor} whitespace-nowrap shrink-0 leading-none`}
    >
      {brandName}
    </span>
  );
};
