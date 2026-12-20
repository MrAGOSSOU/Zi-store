'use client';

import React from 'react';
import Image from 'next/image';
import { Leaf } from 'lucide-react';

interface KitImageFrameProps {
  src: string | null;
  alt: string;
  kitName: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  compact?: boolean;
}

export function KitImageFrame({
  src,
  alt,
  kitName,
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  className = 'object-cover',
  compact = false,
}: KitImageFrameProps) {
  if (!src) {
    return (
      <div className="w-full h-full bg-mineral/65 flex flex-col items-center justify-center text-center p-4">
        <div
          className={`${
            compact ? 'w-8 h-8 mb-1' : 'w-12 h-12 mb-3'
          } rounded-full bg-surface border border-sagelight flex items-center justify-center text-forest shadow-sm`}
        >
          <Leaf className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
        </div>
        {!compact && (
          <>
            <p className="font-serif text-base font-semibold text-forest">{kitName}</p>
            <p className="mt-1 text-xs text-forest/65 max-w-[220px]">
              Visuel officiel bientôt disponible
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className={className}
    />
  );
}
