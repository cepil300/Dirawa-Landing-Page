import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { MENU_CATEGORIES } from '../data/menu';
import type { MenuCategory, MenuItem, SiteContent } from '../types/shop';
import { formatRupiah } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface MenuSectionProps {
  items: MenuItem[];
  siteContent: SiteContent;
  selectedCategory: 'Semua' | MenuCategory;
  searchQuery: string;
  onCategoryChange: (cat: 'Semua' | MenuCategory) => void;
  onSearchChange: (value: string) => void;
  onSelectItem: (item: MenuItem) => void;
}

export function MenuSection({
  items,
  siteContent,
  selectedCategory,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onSelectItem,
}: MenuSectionProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setFilterOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFilterOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [filterOpen]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredMenu = items.filter((item) => {
    const matchesCategory =
      selectedCategory === 'Semua' || item.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.notes.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <section id="menu" className="bg-white min-h-[70vh]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] pt-10 pb-8 md:pt-14">
        <div className="text-center max-w-2xl mx-auto mb-9">
          <h1
            className="font-bold text-[#194D2E] leading-[1.06] tracking-[-0.04em]"
            style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.5rem)' }}
          >
            Daftar Menu
          </h1>
          <p className="mt-3 text-[16px] text-[#526058]">
            Coffee Series, Non Coffee Series, Fusion Series, Classic Series,
            Toast &amp; Burger, hingga Snacks / Bites.
          </p>
        </div>

        {/* Search input with category filter dropdown on the right */}
        <div className="flex items-center gap-3 max-w-2xl mx-auto mb-10">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-[#526058] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari menu..."
              aria-label="Cari menu"
              className="w-full h-11 pl-11 pr-9 rounded-full border border-[#0F1A14]/15 bg-white text-sm text-[#0F1A14] placeholder:text-[#526058] focus:border-[#194D2E] outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full text-[#526058] hover:text-[#194D2E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div ref={filterRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={filterOpen}
              aria-label="Filter kategori menu"
              className={`h-11 px-4 sm:px-5 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory !== 'Semua'
                  ? 'bg-[#194D2E] text-white hover:bg-[#123922]'
                  : 'bg-[#EAF2ED] text-[#194D2E] hover:bg-[#D8E7DE]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {selectedCategory === 'Semua' ? 'Filter' : selectedCategory}
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  filterOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {filterOpen && (
              <div
                role="listbox"
                aria-label="Pilih kategori menu"
                className="absolute right-0 mt-2 w-56 rounded-[14px] bg-white border border-[#0F1A14]/12 shadow-[0_12px_32px_rgba(15,26,20,0.12)] py-1.5 z-30"
              >
                {MENU_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        onCategoryChange(category);
                        setFilterOpen(false);
                      }}
                      className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#EAF2ED] text-[#194D2E] font-semibold'
                          : 'text-[#0F1A14] hover:bg-[#F4F8F5]'
                      }`}
                    >
                      <span>{category}</span>
                      {isActive && (
                        <Check
                          className="w-4 h-4 text-[#194D2E] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 4-column square centered menu grid matching lokale.coffee .lkh-favs */}
        {filteredMenu.length === 0 ? (
          <div className="py-16 px-4 text-center rounded-[16px] bg-[#EAF2ED]">
            <p className="text-[15px] font-medium text-[#0F1A14]">
              Menu tidak ditemukan untuk &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onCategoryChange('Semua');
              }}
              className="mt-3 text-sm font-semibold text-[#194D2E] underline underline-offset-4 cursor-pointer"
            >
              Tampilkan semua menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 sm:gap-x-6 gap-y-8">
            {filteredMenu.map((item) => (
              <article key={item.id} className="group">
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="w-full flex flex-col items-center text-center cursor-pointer focus-visible:outline-none"
                >
                  <div className="relative w-full aspect-square rounded-[12px] overflow-hidden bg-[#EAF2ED] group-focus-visible:ring-2 group-focus-visible:ring-[#194D2E] group-focus-visible:ring-offset-2">
                    <ResilientImage
                      src={item.image || ''}
                      alt={item.imageAlt || item.name}
                      fallbackLabel={item.name}
                      className="w-full h-full object-cover transition-transform duration-400 group-hover:scale-105"
                    />
                    {item.tag && (
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center h-7 px-2.5 rounded-full bg-white shadow-[0_2px_8px_rgba(15,26,20,0.12)] text-[12px] font-semibold leading-none text-[#0F1A14] whitespace-nowrap">
                        {item.tag}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3.5 text-[16px] sm:text-[17px] font-semibold leading-[1.3] text-[#0F1A14] group-hover:text-[#194D2E] transition-colors">
                    {item.name}
                  </h2>
                  <p className="mt-1 text-[14px] font-semibold text-[#194D2E] tabular-nums">
                    {item.priceLabel ? item.priceLabel : formatRupiah(item.price)}
                  </p>
                </button>
              </article>
            ))}
          </div>
        )}

        <p className="mt-14 pt-6 border-t border-[#0F1A14]/12 text-center text-xs text-[#526058]">
          Seluruh menu disajikan langsung di {siteContent.shopFullName},{' '}
          {siteContent.address}, {siteContent.city}.
        </p>
      </div>
    </section>
  );
}
