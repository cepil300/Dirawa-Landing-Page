import { withBase } from '../lib/assetUrl';

interface BrandLogoProps {
  variant?: 'green' | 'white';
  className?: string;
}

export function BrandLogo({
  variant = 'green',
  className = 'h-[22px] md:h-7',
}: BrandLogoProps) {
  const src =
    variant === 'white'
      ? withBase('/assets/dirawa-logo-white.png')
      : withBase('/assets/dirawa-logo-green.png');

  return (
    <img
      src={src}
      alt="DIRAWA"
      width={958}
      height={181}
      className={`w-auto object-contain select-none pointer-events-none shrink-0 ${className}`}
      draggable={false}
    />
  );
}
