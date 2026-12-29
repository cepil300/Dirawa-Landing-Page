import { HERO_IMAGE, SHOP_INFO } from '../data/menu';
import { LokaleButton } from './LokaleButton';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onExploreMenu: () => void;
  onVisitLocation: () => void;
}

export function HeroSection({
  onExploreMenu,
  onVisitLocation,
}: HeroSectionProps) {
  return (
    <section id="beranda" className="bg-white">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] pt-6 pb-4">
        {/* Banner-first hero matching lokale.coffee */}
        <div className="aspect-[16/9] max-h-[580px] w-full rounded-[16px] overflow-hidden bg-[#EAF2ED]">
          <ResilientImage
            src={HERO_IMAGE}
            alt="Suasana kedai kopi Dirawa Coffee Cipondoh di Kota Tangerang"
            fallbackLabel="Dirawa Coffee Cipondoh"
            className="w-full h-full object-cover"
          />
        </div>

        {/* 7/5 bottom-aligned headline & actions block */}
        <div className="mt-10 md:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-[35px] items-end">
          <div className="lg:col-span-7">
            <p className="text-[15px] font-semibold text-[#194D2E] mb-3.5">
              {SHOP_INFO.fullName}
            </p>
            <h1
              className="font-bold text-[#194D2E] leading-[1.03] tracking-[-0.045em]"
              style={{ fontSize: 'clamp(2.35rem, 5.2vw, 4.5rem)' }}
            >
              Segelas kopi yang menemani senjamu
            </h1>
          </div>

          <div className="lg:col-span-5">
            <p className="text-[17px] md:text-[18px] leading-[1.6] text-[#526058] max-w-[460px]">
              {SHOP_INFO.description}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <LokaleButton
                label="Lihat menu"
                variant="solid"
                onClick={onExploreMenu}
              />
              <LokaleButton
                label="Lokasi & jam buka"
                variant="line"
                onClick={onVisitLocation}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
