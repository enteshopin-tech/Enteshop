import React, { useState } from 'react';
import { Store } from 'lucide-react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackText?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = '',
  fallbackText,
  ...props
}) => {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (error || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-plum-50/70 border border-plum-100 text-plum-700 p-4 text-center ${className}`}
        aria-label={alt || 'Image placeholder'}
      >
        <Store className="w-8 h-8 opacity-40 mb-1" />
        <span className="text-xs font-medium text-slate-500 line-clamp-1">
          {fallbackText || alt || 'EnteShop'}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 skeleton-shimmer z-10" aria-hidden="true" />
      )}
      <img
        src={src}
        alt={alt || 'Business photography'}
        referrerPolicy="no-referrer"
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        {...props}
      />
    </div>
  );
};
