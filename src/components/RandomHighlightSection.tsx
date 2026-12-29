import { useEffect, useState } from 'react';
import type { MenuItem } from '../types/shop';
import { formatRupiah } from '../utils/format';
import { LokaleButton } from './LokaleButton';
import { ResilientImage } from './ResilientImage';

interface RandomHighlightSectionProps {
  items: MenuItem[];
  onSelectItem: (item: MenuItem) => void;
  onOpenMenuTab: () => void;
  isModalOpen: boolean;
}

const SLIDE_INTERVAL_MS = 4500;

export function RandomHighlightSection({
  items,
  onSelectItem,
  onOpenMenuTab,
  isModalOpen,
}: RandomHighlightSectionProps) {
  const [slideIndex, setSlideIndex] = useState<number>(() =>
    Math.floor(Math.random() * Math.max(1, items.length))
  );
  const [isTransitionEnabled, setIsTransitionEnabled] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const extendedItems = items.length > 0 ? [...items, items[0]] : [];

  useEffect(() => {
    if (items.length <= 1 || isPaused || isModalOpen) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setIsTransitionEnabled(true);
      setSlideIndex((prev) => prev + 1);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [items.length, isPaused, isModalOpen]);

  const handleTransitionEnd = () => {
    if (slideIndex >= items.length) {
      setIsTransitionEnabled(false);
      setSlideIndex(0);
    }
  };

  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="highlight-heading"
      className="bg-white pt-16 md:pt-24"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] mb-7">
        <h2
          id="highlight-heading"
          className="font-bold text-[#194D2E] leading-[1.06] tracking-[-0.04em]"
          style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3rem)' }}
        >
          Favorit DIRAWA
        </h2>
      </div>

      {/* Borderless seamless infinite left-sliding track with zero indicators */}
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className="w-full overflow-hidden"
      >
        <div
          onTransitionEnd={handleTransitionEnd}
          className={`flex ${
            isTransitionEnabled
              ? 'transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]'
              : 'transition-none'
          }`}
          style={{ transform: `translateX(-${slideIndex * 100}%)` }}
        >
          {extendedItems.map((item, idx) => (
            <article key={`${item.id}-${idx}`} className="w-full shrink-0">
              <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                <div className="lg:col-span-6">
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="block w-full aspect-[4/3] rounded-[16px] overflow-hidden bg-[#EAF2ED] cursor-pointer group"
                  >
                    <ResilientImage
                      src={item.image || ''}
                      alt={item.imageAlt || item.name}
                      fallbackLabel={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </button>
                </div>

                <div className="lg:col-span-6 flex flex-col items-start">
                  <p className="text-[14px] font-semibold text-[#194D2E]">
                    {item.category}
                    {item.tag ? ` · ${item.tag}` : ''}
                  </p>

                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="mt-2.5 text-left cursor-pointer group"
                  >
                    <h3
                      className="font-bold text-[#0F1A14] group-hover:text-[#194D2E] transition-colors leading-[1.08] tracking-[-0.03em]"
                      style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
                    >
                      {item.name}
                    </h3>
                  </button>

                  <p className="mt-4 text-[17px] leading-[1.65] text-[#526058] max-w-[480px]">
                    {item.description}
                  </p>

                  <p className="mt-5 text-[15px] text-[#526058]">
                    {item.notes}
                    <span aria-hidden="true" className="mx-2 text-[#0F1A14]/25">
                      ·
                    </span>
                    <span className="font-bold text-[#194D2E] tabular-nums">
                      {item.priceLabel ? item.priceLabel : formatRupiah(item.price)}
                    </span>
                  </p>

                  <div className="mt-7">
                    <LokaleButton
                      label="Lihat semua menu"
                      variant="solid"
                      onClick={onOpenMenuTab}
                    />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
