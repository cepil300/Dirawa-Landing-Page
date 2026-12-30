import { MENU_CATEGORIES, ROASTERY_IMAGE } from '../data/menu';
import { resolveImageSrc } from '../lib/siteData';
import type { MenuCategory, PageBlock, SiteContent } from '../types/shop';
import { EditableText } from './EditableText';
import { LokaleButton } from './LokaleButton';
import { ResilientImage } from './ResilientImage';

interface StorySectionProps {
  siteContent: SiteContent;
  menuCount: number;
  block?: PageBlock;
  onSelectMenuCategory: (category: MenuCategory) => void;
  onOpenCeritaTab: () => void;
  onInlineEdit?: (field: keyof PageBlock, value: string) => void;
  onEditingChange?: (editing: boolean) => void;
}

const BG_MAP: Record<string, string> = {
  white: 'bg-white',
  sage: 'bg-[#EAF2ED]',
  green: 'bg-[#194D2E] text-white',
};

const PAD_MAP: Record<string, string> = {
  compact: 'py-12 md:py-14',
  normal: 'pt-20 md:pt-24 pb-4',
  spacious: 'py-24 md:py-28',
};

export function StorySection({
  siteContent,
  menuCount,
  block,
  onSelectMenuCategory,
  onOpenCeritaTab,
  onInlineEdit,
  onEditingChange,
}: StorySectionProps) {
  const categoryCount = MENU_CATEGORIES.filter((c) => c !== 'Semua').length;
  const tone = block?.bgTone || 'white';
  const isDark = tone === 'green';
  const pad = PAD_MAP[block?.padding || 'normal'] || PAD_MAP.normal;
  const heading = block?.heading?.trim() || 'Setia menemani sore hingga malam';
  const body =
    block?.body?.trim() ||
    `Berlokasi di kawasan Kunciran Jaya, Cipondoh, ${siteContent.shopFullName} hadir dengan latar pemandangan sunset di pinggir danau untuk bekerja santai maupun berkumpul bersama teman.`;
  const btnLabel = block?.buttonLabel?.trim() || 'Baca cerita kami';
  const imgSrc = block?.imageUrl?.trim()
    ? resolveImageSrc(block.imageUrl, ROASTERY_IMAGE)
    : ROASTERY_IMAGE;
  const showStats = block?.showStats !== false;
  const showConcepts = block?.showConceptCards !== false;

  return (
    <section id="cerita" className={`${BG_MAP[tone] || BG_MAP.white}`}>
      <div className={`max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] ${pad}`}>
        {/* Intro 11/10 split matching lokale.coffee .lkh-intro */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,11fr)_minmax(0,10fr)] gap-10 lg:gap-14 items-center">
          <div>
            <EditableText
              as="h2"
              value={heading}
              onEdit={onInlineEdit ? (v) => onInlineEdit('heading', v) : undefined}
              onEditingChange={onEditingChange}
              className={`font-bold leading-[1.06] tracking-[-0.04em] ${
                isDark ? 'text-white' : 'text-[#194D2E]'
              }`}
              style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3rem)' }}
            />
            <EditableText
              as="p"
              value={body}
              multiline
              onEdit={onInlineEdit ? (v) => onInlineEdit('body', v) : undefined}
              onEditingChange={onEditingChange}
              className={`mt-4 text-[17px] leading-[1.65] max-w-[520px] ${
                isDark ? 'text-white/85' : 'text-[#526058]'
              }`}
            />

            {/* 2-column stats strip matching lokale.coffee .lkh-stats */}
            {showStats && (
              <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 max-w-[520px]">
                <div
                  className={`flex flex-col-reverse gap-1 pt-4 border-t ${
                    isDark ? 'border-white/20' : 'border-[#0F1A14]/12'
                  }`}
                >
                  <dt
                    className={`text-[14px] ${
                      isDark ? 'text-white/80' : 'text-[#526058]'
                    }`}
                  >
                    {siteContent.hoursRegularDays}
                  </dt>
                  <dd
                    className={`font-bold leading-none tracking-[-0.03em] tabular-nums ${
                      isDark ? 'text-white' : 'text-[#194D2E]'
                    }`}
                    style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2.25rem)' }}
                  >
                    {siteContent.hoursRegularTime.replace(' WIB', '')}
                  </dd>
                </div>
                <div
                  className={`flex flex-col-reverse gap-1 pt-4 border-t ${
                    isDark ? 'border-white/20' : 'border-[#0F1A14]/12'
                  }`}
                >
                  <dt
                    className={`text-[14px] ${
                      isDark ? 'text-white/80' : 'text-[#526058]'
                    }`}
                  >
                    {siteContent.hoursSaturdayDays}
                  </dt>
                  <dd
                    className={`font-bold leading-none tracking-[-0.03em] tabular-nums ${
                      isDark ? 'text-white' : 'text-[#194D2E]'
                    }`}
                    style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2.25rem)' }}
                  >
                    {siteContent.hoursSaturdayTime.replace(' WIB', '')}
                  </dd>
                </div>
                <div
                  className={`flex flex-col-reverse gap-1 pt-4 border-t ${
                    isDark ? 'border-white/20' : 'border-[#0F1A14]/12'
                  }`}
                >
                  <dt
                    className={`text-[14px] ${
                      isDark ? 'text-white/80' : 'text-[#526058]'
                    }`}
                  >
                    Pilihan menu
                  </dt>
                  <dd
                    className={`font-bold leading-none tracking-[-0.03em] tabular-nums ${
                      isDark ? 'text-white' : 'text-[#194D2E]'
                    }`}
                    style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2.25rem)' }}
                  >
                    {menuCount} sajian
                  </dd>
                </div>
                <div
                  className={`flex flex-col-reverse gap-1 pt-4 border-t ${
                    isDark ? 'border-white/20' : 'border-[#0F1A14]/12'
                  }`}
                >
                  <dt
                    className={`text-[14px] ${
                      isDark ? 'text-white/80' : 'text-[#526058]'
                    }`}
                  >
                    Kategori
                  </dt>
                  <dd
                    className={`font-bold leading-none tracking-[-0.03em] ${
                      isDark ? 'text-white' : 'text-[#194D2E]'
                    }`}
                    style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2.25rem)' }}
                  >
                    {categoryCount} seri
                  </dd>
                </div>
              </dl>
            )}

            <div className="mt-7">
              <LokaleButton
                label={btnLabel}
                variant={isDark ? 'white-line' : 'line'}
                onClick={onOpenCeritaTab}
              />
            </div>
          </div>

          <div className="aspect-[16/9] rounded-[16px] overflow-hidden bg-[#EAF2ED]">
            <ResilientImage
              src={imgSrc}
              alt="Biji kopi pilihan yang disiapkan untuk seduhan fresh brew di Dirawa Coffee Cipondoh"
              fallbackLabel="Dirawa Coffee Cipondoh"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Two concept cards matching lokale.coffee .lkh-concepts */}
        {showConcepts && (
          <div className="mt-20 md:mt-24">
            <h2
              className={`font-bold leading-[1.06] tracking-[-0.04em] mb-7 ${
                isDark ? 'text-white' : 'text-[#194D2E]'
              }`}
              style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3rem)' }}
            >
              Dua sajian utama DIRAWA
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col items-start min-h-[300px] sm:min-h-[320px] p-8 sm:p-10 rounded-[16px] bg-[#EAF2ED]">
                <span className="inline-flex items-center h-[30px] px-3 rounded-full bg-white text-[#194D2E] text-[13px] font-semibold">
                  Minuman segar
                </span>
                <h3 className="mt-6 text-3xl sm:text-4xl font-bold tracking-[-0.035em] text-[#194D2E]">
                  Coffee, Non Coffee &amp; Fusion
                </h3>
                <p className="mt-3 mb-7 max-w-[420px] text-[16px] leading-[1.6] text-[#526058]">
                  Kopi Dirawa, Aren Latte, Pandan, hingga Taro Latte, Choco Matcha
                  Latte, Taro Cream Cheese, dan Thai Tea Cream Cheese.
                </p>
                <div className="mt-auto">
                  <LokaleButton
                    label="Lihat menu kopi"
                    variant="solid"
                    onClick={() => onSelectMenuCategory('Coffee Series')}
                  />
                </div>
              </div>

              <div className="dirawa-gradient-card flex flex-col items-start min-h-[300px] sm:min-h-[320px] p-8 sm:p-10 rounded-[16px] text-white">
                <span className="inline-flex items-center h-[30px] px-3 rounded-full bg-white/15 border border-white/35 text-white text-[13px] font-semibold">
                  Camilan hangat
                </span>
                <h3 className="mt-6 text-3xl sm:text-4xl font-bold tracking-[-0.035em] text-white">
                  Toast, Burger &amp; Bites
                </h3>
                <p className="mt-3 mb-7 max-w-[420px] text-[16px] leading-[1.6] text-white/90">
                  Egg &amp; Cheese Toast, Beef Patty Burger, Roti Bakar, hingga
                  Mix Platter, Baso Goreng, Sosis Goreng, dan Kentang Goreng.
                </p>
                <div className="mt-auto">
                  <LokaleButton
                    label="Lihat makanan"
                    variant="white"
                    onClick={() => onSelectMenuCategory('Toast & Burger')}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
