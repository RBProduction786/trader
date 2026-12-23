import React, { useState } from 'react';
import { Calculator } from 'lucide-react';
import type { ImageSource, VisualConfig } from '../types';
import { getSeedVisualByKey } from '../data/seedCatalog';
import { CalculatorVisual } from './CalculatorVisual';

interface ProductMediaProps {
  imageUrl?: string;
  imageSource: ImageSource;
  visualKey?: string;
  visualConfig?: VisualConfig;
  alt: string;
  className?: string;
}

export const ProductMedia: React.FC<ProductMediaProps> = ({
  imageUrl,
  imageSource,
  visualKey,
  visualConfig,
  alt,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const resolvedVisual = visualConfig || getSeedVisualByKey(visualKey);

  if (imageUrl && !imgError && imageSource !== 'model_render') {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover object-center ${className}`}
      />
    );
  }

  if (resolvedVisual) {
    return <CalculatorVisual config={resolvedVisual} alt={alt} className={className} />;
  }

  // Fallback styled container (Zero-Broken-Image Policy)
  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-4 ${className}`}
      role="img"
      aria-label={alt}
    >
      <Calculator className="w-12 h-12 stroke-[1.25] text-royal-700/70 mb-2" />
      <span className="text-xs font-medium text-slate-600 text-center line-clamp-2">{alt}</span>
    </div>
  );
};
