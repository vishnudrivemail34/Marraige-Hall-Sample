import { useState } from 'react';
import { OrnamentCrest } from './Ornament.tsx';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  fallbackSubtitle,
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  const isSafe =
    typeof src === 'string' &&
    src.trim() !== '' &&
    (src.startsWith('/src/assets/') ||
      src.startsWith('/api/assets/') ||
      src.startsWith('https://') ||
      src.startsWith('http://'));

  if (!isSafe || failed) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center px-6 py-10 text-center bg-gradient-to-br from-[#35271F] via-[#463327] to-[#241913] text-[#FFFDF7] relative overflow-hidden"
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-3 border border-[#C5A46D]/30 pointer-events-none"
          aria-hidden="true"
        />
        <OrnamentCrest className="w-10 h-10 text-[#C5A46D] mb-4 opacity-85" />
        {fallbackTitle && (
          <p className="font-display text-2xl text-[#FFFDF7] leading-snug max-w-xs">
            {fallbackTitle}
          </p>
        )}
        {fallbackSubtitle && (
          <p className="mt-2 text-xs text-[#DEC89E]/85 max-w-xs leading-relaxed">
            {fallbackSubtitle}
          </p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
