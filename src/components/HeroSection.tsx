import { HERO_IMAGE } from '../data/menu';
import { resolveImageSrc } from '../lib/siteData';
import type { PageBlock, SiteContent } from '../types/shop';
import { EditableText } from './EditableText';
import { LokaleButton } from './LokaleButton';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  siteContent: SiteContent;
  block?: PageBlock;
  onExploreMenu: () => void;
  onVisitLocation: () => void;
  onNavigateLink?: (link: string) => void;
  onInlineEdit?: (field: keyof PageBlock, value: string) => void;
  onEditingChange?: (editing: boolean) => void;
}

const BG_MAP: Record<string, string> = {
  white: 'bg-white text-[#0F1A14]',
  sage: 'bg-[#EAF2ED] text-[#0F1A14]',
  green: 'bg-[#194D2E] text-white',
};

const PAD_MAP: Record<string, string> = {
  compact: 'pt-4 pb-6',
  normal: 'pt-6 pb-4',
  spacious: 'pt-10 pb-12',
};

export function HeroSection({
  siteContent,
  block,
  onExploreMenu,
  onVisitLocation,
  onNavigateLink,
  onInlineEdit,
  onEditingChange,
}: HeroSectionProps) {
  const tone = block?.bgTone || 'white';
  const isDark = tone === 'green';
  const pad = PAD_MAP[block?.padding || 'normal'] || PAD_MAP.normal;
  const title = block?.heading?.trim() || siteContent.heroTitle;
  const desc = block?.body?.trim() || siteContent.shopDescription;
  const eyebrow = block?.eyebrow?.trim() || siteContent.shopFullName;
  const imgSrc = block?.imageUrl?.trim()
    ? resolveImageSrc(block.imageUrl, HERO_IMAGE)
    : resolveImageSrc(siteContent.heroImageUrl, HERO_IMAGE);
  const btn1Label = block?.buttonLabel?.trim() || 'Lihat menu';
  const btn2Label = block?.secondaryButtonLabel?.trim() || 'Lokasi & jam buka';

  const handlePrimary = () => {
    if (block?.buttonLink && onNavigateLink) {
      onNavigateLink(block.buttonLink);
    } else {
      onExploreMenu();
    }
  };

  const handleSecondary = () => {
    if (block?.secondaryButtonLink && onNavigateLink) {
      onNavigateLink(block.secondaryButtonLink);
    } else {
      onVisitLocation();
    }
  };

  return (
    <section id="beranda" className={BG_MAP[tone] || BG_MAP.white}>
      <div className={`max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] ${pad}`}>
        {/* Banner-first hero matching lokale.coffee */}
        <div className="aspect-[16/9] max-h-[580px] w-full rounded-[16px] overflow-hidden bg-[#EAF2ED]">
          <ResilientImage
            src={imgSrc}
            alt={`Suasana kedai kopi ${siteContent.shopFullName}`}
            fallbackLabel={siteContent.shopFullName}
            className="w-full h-full object-cover"
          />
        </div>

        {/* 7/5 bottom-aligned headline & actions block */}
        <div className="mt-10 md:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-[35px] items-end">
          <div className="lg:col-span-7">
            <EditableText
              as="p"
              value={eyebrow}
              onEdit={onInlineEdit ? (v) => onInlineEdit('eyebrow', v) : undefined}
              onEditingChange={onEditingChange}
              className={`text-[15px] font-semibold mb-3.5 ${
                isDark ? 'text-white/90' : 'text-[#194D2E]'
              }`}
            />
            <EditableText
              as="h1"
              value={title}
              onEdit={onInlineEdit ? (v) => onInlineEdit('heading', v) : undefined}
              onEditingChange={onEditingChange}
              className={`font-bold leading-[1.03] tracking-[-0.045em] ${
                isDark ? 'text-white' : 'text-[#194D2E]'
              }`}
              style={{ fontSize: 'clamp(2.35rem, 5.2vw, 4.5rem)' }}
            />
          </div>

          <div className="lg:col-span-5">
            <EditableText
              as="p"
              value={desc}
              multiline
              onEdit={onInlineEdit ? (v) => onInlineEdit('body', v) : undefined}
              onEditingChange={onEditingChange}
              className={`text-[17px] md:text-[18px] leading-[1.6] max-w-[460px] ${
                isDark ? 'text-white/85' : 'text-[#526058]'
              }`}
            />
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <LokaleButton
                label={btn1Label}
                variant={isDark ? 'white' : 'solid'}
                onClick={handlePrimary}
              />
              {btn2Label && (
                <LokaleButton
                  label={btn2Label}
                  variant={isDark ? 'white-line' : 'line'}
                  onClick={handleSecondary}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
