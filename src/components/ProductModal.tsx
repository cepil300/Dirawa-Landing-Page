import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { MenuItem } from '../types/shop';
import { formatRupiah } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface ProductModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export function ProductModal({ item, onClose }: ProductModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1A14]/55 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className="w-full max-w-[820px] bg-white rounded-[16px] overflow-hidden shadow-xl animate-sheet-up grid grid-cols-1 sm:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: full-height landscape photo */}
        {item.image && (
          <div className="relative sm:col-span-6 aspect-[16/10] sm:aspect-auto sm:min-h-[380px] bg-[#EAF2ED]">
            <ResilientImage
              src={item.image}
              alt={item.imageAlt || item.name}
              fallbackLabel={item.name}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail menu"
              className="sm:hidden absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#0F1A14] flex items-center justify-center shadow-sm cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Right: compact details, zero scrollbar */}
        <div
          className={`${
            item.image ? 'sm:col-span-6' : 'sm:col-span-12'
          } p-5 sm:p-7 flex flex-col justify-between gap-5`}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold text-[#194D2E]">
                {item.category}
                {item.tag ? ` · ${item.tag}` : ''}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail menu"
                className="hidden sm:flex -mt-1.5 -mr-1.5 w-8 h-8 rounded-full hover:bg-[#EAF2ED] text-[#526058] hover:text-[#194D2E] items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2
              id="product-modal-title"
              className="mt-1.5 text-2xl sm:text-[26px] font-bold tracking-[-0.03em] leading-tight text-[#0F1A14]"
            >
              {item.name}
            </h2>

            <p className="mt-2.5 text-sm leading-relaxed text-[#526058]">
              {item.description}
            </p>

            <dl className="mt-5 divide-y divide-[#0F1A14]/12 border-t border-b border-[#0F1A14]/12 text-[13px]">
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-[#526058] shrink-0">Catatan rasa</dt>
                <dd className="text-[#0F1A14] font-medium text-right">
                  {item.notes}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-[#526058] shrink-0">Penyajian</dt>
                <dd className="text-[#0F1A14] text-right leading-snug">
                  {item.servingInfo}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3 items-baseline">
                <dt className="text-[#526058] shrink-0">Harga di kedai</dt>
                <dd className="text-base font-bold text-[#194D2E] tabular-nums text-right">
                  {item.priceLabel ? item.priceLabel : formatRupiah(item.price)}
                </dd>
              </div>
            </dl>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
