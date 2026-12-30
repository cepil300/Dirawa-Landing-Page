import { useEffect, useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const trimmed = (src || '').trim();

  if (!trimmed || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#EAF2ED] to-[#D4E3D9] flex items-center justify-center text-[#194D2E]/55"
      >
        <span
          aria-hidden="true"
          className="font-bold leading-none select-none text-[clamp(2rem,3.5vw,3.5rem)]"
        >
          ?
        </span>
      </div>
    );
  }

  return (
    <img
      src={trimmed}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
