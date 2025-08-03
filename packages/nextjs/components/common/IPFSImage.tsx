"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { getDisplayableIPFSURL, getIPFSFallbackURL } from '~~/utils/ipfs';

interface IPFSImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  sizes?: string;
  className?: string;
  fallbackSrc?: string;
  onError?: () => void;
  onLoad?: () => void;
}

const IPFSImage: React.FC<IPFSImageProps> = ({
  src,
  alt,
  width,
  height,
  fill = false,
  sizes,
  className,
  fallbackSrc,
  onError,
  onLoad,
}) => {
  const [currentSrc, setCurrentSrc] = useState(getDisplayableIPFSURL(src));
  const [errorCount, setErrorCount] = useState(0);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (errorCount < 4) {
      // Try different IPFS gateways
      const fallbackSrc = getIPFSFallbackURL(src, errorCount + 1);
      setCurrentSrc(fallbackSrc);
      setErrorCount(prev => prev + 1);
    } else {
      // All IPFS gateways failed, show fallback or error state
      setHasError(true);
      if (fallbackSrc) {
        setCurrentSrc(fallbackSrc);
      }
      onError?.();
    }
  };

  const handleLoad = () => {
    setHasError(false);
    onLoad?.();
  };

  // If all attempts failed and no fallback, show placeholder
  if (hasError && !fallbackSrc) {
    return (
      <div 
        className={`bg-white/10 border border-white/20 rounded-xl flex items-center justify-center ${className}`}
        style={{ width: fill ? '100%' : width, height: fill ? '100%' : height }}
      >
        <svg className="w-8 h-8 text-white/40" fill="currentColor" viewBox="0 0 24 24">
          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
        </svg>
      </div>
    );
  }

  return (
    <Image
      src={currentSrc}
      alt={alt}
      width={width}
      height={height}
      fill={fill}
      sizes={sizes}
      className={className}
      onError={handleError}
      onLoad={handleLoad}
      unoptimized={currentSrc.includes('ipfs')} // Don't optimize IPFS images
    />
  );
};

export default IPFSImage; 