import { resolveImageSrc } from '../lib/siteData';
import type {
  MenuCategory,
  MenuItem,
  PageBlock,
  SiteContent,
} from '../types/shop';
import { EditableText } from './EditableText';
import { HeroSection } from './HeroSection';
import { LocationSection } from './LocationSection';
import { LokaleButton } from './LokaleButton';
import { RandomHighlightSection } from './RandomHighlightSection';
import { ResilientImage } from './ResilientImage';
import { StorySection } from './StorySection';

interface PageBlockRendererProps {
  block: PageBlock;
  siteContent: SiteContent;
  menuItems: MenuItem[];
  isModalOpen?: boolean;
  isBuilder?: boolean;
  onSelectItem?: (item: MenuItem) => void;
  onSelectMenuCategory?: (category: MenuCategory) => void;
  onNavigate?: (target: string) => void;
  onInlineEdit?: (field: keyof PageBlock, value: string) => void;
  onEditingChange?: (editing: boolean) => void;
}

const BG_TONE_CLASS: Record<string, string> = {
  white: 'bg-white text-[#0F1A14]',
  sage: 'bg-[#EAF2ED] text-[#0F1A14]',
  green: 'bg-[#194D2E] text-white',
};

const PAD_CLASS: Record<string, string> = {
  compact: 'py-10 md:py-12',
  normal: 'py-16 md:py-20',
  spacious: 'py-24 md:py-28',
};

const ALIGN_CLASS: Record<string, string> = {
  left: 'text-left items-start',
  center: 'text-center items-center mx-auto',
  right: 'text-right items-end ml-auto',
};

const SPACER_HEIGHT: Record<string, string> = {
  sm: 'h-6 md:h-8',
  md: 'h-12 md:h-16',
  lg: 'h-20 md:h-28',
};

export function PageBlockRenderer({
  block,
  siteContent,
  menuItems,
  isModalOpen = false,
  isBuilder = false,
  onSelectItem = () => {},
  onSelectMenuCategory = () => {},
  onNavigate = () => {},
  onInlineEdit,
  onEditingChange,
}: PageBlockRendererProps) {
  const handleActionLink = (link?: string) => {
    if (isBuilder) return;
    const raw = (link || '').trim();
    if (!raw) return;
    if (['beranda', 'menu', 'cerita', 'lokasi'].includes(raw)) {
      onNavigate(raw);
      return;
    }
    if (/^https?:\/\//i.test(raw)) {
      window.open(raw, '_blank', 'noopener,noreferrer');
      return;
    }
    if (/^tel:/i.test(raw)) {
      window.location.href = raw;
      return;
    }
    if (raw.startsWith('/')) {
      onNavigate(raw.replace(/^\/+/, '') || 'beranda');
    }
  };

  if (block.type === 'hero') {
    return (
      <HeroSection
        siteContent={siteContent}
        block={block}
        onExploreMenu={() => !isBuilder && onNavigate('menu')}
        onVisitLocation={() => !isBuilder && onNavigate('lokasi')}
        onNavigateLink={handleActionLink}
        onInlineEdit={onInlineEdit}
        onEditingChange={onEditingChange}
      />
    );
  }

  if (block.type === 'highlights') {
    return (
      <RandomHighlightSection
        items={menuItems}
        block={block}
        onSelectItem={isBuilder ? () => {} : onSelectItem}
        onOpenMenuTab={() => !isBuilder && onNavigate(block.buttonLink || 'menu')}
        isModalOpen={isModalOpen || isBuilder}
        onInlineEdit={onInlineEdit}
        onEditingChange={onEditingChange}
      />
    );
  }

  if (block.type === 'story') {
    return (
      <StorySection
        siteContent={siteContent}
        menuCount={menuItems.length}
        block={block}
        onSelectMenuCategory={isBuilder ? () => {} : onSelectMenuCategory}
        onOpenCeritaTab={() => !isBuilder && onNavigate(block.buttonLink || 'cerita')}
        onInlineEdit={onInlineEdit}
        onEditingChange={onEditingChange}
      />
    );
  }

  if (block.type === 'location') {
    return (
      <LocationSection
        siteContent={siteContent}
        block={block}
        onInlineEdit={onInlineEdit}
        onEditingChange={onEditingChange}
      />
    );
  }

  const tone = block.bgTone || 'white';
  const isDark = tone === 'green';
  const pad = PAD_CLASS[block.padding || 'normal'] || PAD_CLASS.normal;

  if (block.type === 'cta_banner') {
    const align = block.align || 'left';
    const isExternal = !isBuilder && /^https?:\/\//i.test((block.buttonLink || '').trim());
    return (
      <section className={`${tone === 'sage' ? 'bg-[#EAF2ED]' : 'bg-white'} ${pad}`}>
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px]">
          <div
            className={`rounded-[16px] px-7 py-10 sm:px-12 sm:py-12 md:px-14 md:py-[52px] ${
              isDark
                ? 'dirawa-gradient-banner text-white'
                : tone === 'sage'
                ? 'bg-white text-[#0F1A14] border border-[#0F1A14]/10'
                : 'bg-[#EAF2ED] text-[#0F1A14]'
            } ${
              align === 'center'
                ? 'flex flex-col items-center text-center'
                : 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] items-center gap-7 lg:gap-14'
            }`}
          >
            <div className={align === 'center' ? 'max-w-[680px]' : ''}>
              {(block.eyebrow || isBuilder) && (
                <EditableText
                  as="p"
                  value={block.eyebrow || ''}
                  onEdit={onInlineEdit ? (v) => onInlineEdit('eyebrow', v) : undefined}
                  onEditingChange={onEditingChange}
                  className={`text-[13px] font-semibold mb-2.5 ${
                    isDark ? 'text-white/85' : 'text-[#194D2E]'
                  }`}
                />
              )}
              {block.heading !== undefined && (
                <EditableText
                  as="h2"
                  value={block.heading}
                  onEdit={onInlineEdit ? (v) => onInlineEdit('heading', v) : undefined}
                  onEditingChange={onEditingChange}
                  className={`font-bold leading-[1.08] tracking-[-0.035em] ${
                    isDark ? 'text-white' : 'text-[#194D2E]'
                  }`}
                  style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
                />
              )}
              {block.body !== undefined && (
                <EditableText
                  as="p"
                  value={block.body}
                  multiline
                  onEdit={onInlineEdit ? (v) => onInlineEdit('body', v) : undefined}
                  onEditingChange={onEditingChange}
                  className={`mt-3.5 text-[16px] sm:text-[18px] leading-[1.6] ${
                    isDark ? 'text-white/90' : 'text-[#526058]'
                  } ${align === 'center' ? 'mx-auto max-w-[580px]' : 'max-w-[580px]'}`}
                />
              )}
            </div>

            {block.buttonLabel && (
              <div className={align === 'center' ? 'mt-7' : 'shrink-0'}>
                <LokaleButton
                  label={block.buttonLabel}
                  variant={isDark ? 'white' : 'solid'}
                  {...(isExternal
                    ? {
                        href: block.buttonLink,
                        target: '_blank',
                        rel: 'noopener noreferrer',
                      }
                    : { onClick: () => handleActionLink(block.buttonLink) })}
                />
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (block.type === 'text_block') {
    const alignClass = ALIGN_CLASS[block.align || 'center'] || ALIGN_CLASS.center;
    const isExternal = !isBuilder && /^https?:\/\//i.test((block.buttonLink || '').trim());
    return (
      <section className={`${BG_TONE_CLASS[tone] || BG_TONE_CLASS.white} ${pad}`}>
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px]">
          <div className={`max-w-[780px] flex flex-col ${alignClass}`}>
            {block.eyebrow && (
              <EditableText
                as="p"
                value={block.eyebrow}
                onEdit={onInlineEdit ? (v) => onInlineEdit('eyebrow', v) : undefined}
                onEditingChange={onEditingChange}
                className={`text-[14px] font-semibold mb-3 ${
                  isDark ? 'text-white/85' : 'text-[#194D2E]'
                }`}
              />
            )}
            {block.heading && (
              <EditableText
                as="h2"
                value={block.heading}
                onEdit={onInlineEdit ? (v) => onInlineEdit('heading', v) : undefined}
                onEditingChange={onEditingChange}
                className={`font-bold leading-[1.08] tracking-[-0.04em] ${
                  isDark ? 'text-white' : 'text-[#194D2E]'
                }`}
                style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3rem)' }}
              />
            )}
            {block.body && (
              <EditableText
                as="p"
                value={block.body}
                multiline
                onEdit={onInlineEdit ? (v) => onInlineEdit('body', v) : undefined}
                onEditingChange={onEditingChange}
                className={`mt-4 text-[17px] leading-[1.7] whitespace-pre-line ${
                  isDark ? 'text-white/85' : 'text-[#526058]'
                }`}
              />
            )}
            {block.buttonLabel && (
              <div className="mt-7">
                <LokaleButton
                  label={block.buttonLabel}
                  variant={isDark ? 'white' : 'solid'}
                  {...(isExternal
                    ? {
                        href: block.buttonLink,
                        target: '_blank',
                        rel: 'noopener noreferrer',
                      }
                    : { onClick: () => handleActionLink(block.buttonLink) })}
                />
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (block.type === 'split_media') {
    const imgRight = block.imagePosition === 'right';
    const isExternal = !isBuilder && /^https?:\/\//i.test((block.buttonLink || '').trim());
    return (
      <section className={`${BG_TONE_CLASS[tone] || BG_TONE_CLASS.sage} ${pad}`}>
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            <div
              className={`lg:col-span-6 ${imgRight ? 'lg:order-2' : 'lg:order-1'}`}
            >
              <div className="aspect-[16/10] w-full rounded-[16px] overflow-hidden bg-[#EAF2ED]">
                <ResilientImage
                  src={resolveImageSrc(block.imageUrl, '')}
                  alt={block.heading || 'Foto Dirawa'}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div
              className={`lg:col-span-6 flex flex-col items-start ${
                imgRight ? 'lg:order-1' : 'lg:order-2'
              }`}
            >
              {block.eyebrow && (
                <EditableText
                  as="p"
                  value={block.eyebrow}
                  onEdit={onInlineEdit ? (v) => onInlineEdit('eyebrow', v) : undefined}
                  onEditingChange={onEditingChange}
                  className={`text-[14px] font-semibold mb-2.5 ${
                    isDark ? 'text-white/85' : 'text-[#194D2E]'
                  }`}
                />
              )}
              {block.heading && (
                <EditableText
                  as="h2"
                  value={block.heading}
                  onEdit={onInlineEdit ? (v) => onInlineEdit('heading', v) : undefined}
                  onEditingChange={onEditingChange}
                  className={`font-bold leading-[1.08] tracking-[-0.04em] ${
                    isDark ? 'text-white' : 'text-[#194D2E]'
                  }`}
                  style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
                />
              )}
              {block.body && (
                <EditableText
                  as="p"
                  value={block.body}
                  multiline
                  onEdit={onInlineEdit ? (v) => onInlineEdit('body', v) : undefined}
                  onEditingChange={onEditingChange}
                  className={`mt-4 text-[17px] leading-[1.65] whitespace-pre-line max-w-[520px] ${
                    isDark ? 'text-white/85' : 'text-[#526058]'
                  }`}
                />
              )}
              {block.buttonLabel && (
                <div className="mt-7">
                  <LokaleButton
                    label={block.buttonLabel}
                    variant={isDark ? 'white' : 'solid'}
                    {...(isExternal
                      ? {
                          href: block.buttonLink,
                          target: '_blank',
                          rel: 'noopener noreferrer',
                        }
                      : { onClick: () => handleActionLink(block.buttonLink) })}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (block.type === 'feature_cards') {
    const cards = block.cards || [];
    const colClass =
      cards.length === 2
        ? 'md:grid-cols-2'
        : cards.length >= 4
        ? 'md:grid-cols-2 lg:grid-cols-4'
        : 'md:grid-cols-3';
    return (
      <section className={`${BG_TONE_CLASS[tone] || BG_TONE_CLASS.white} ${pad}`}>
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px]">
          {(block.eyebrow || block.heading) && (
            <div className="mb-8 md:mb-10 max-w-[680px]">
              {block.eyebrow && (
                <EditableText
                  as="p"
                  value={block.eyebrow}
                  onEdit={onInlineEdit ? (v) => onInlineEdit('eyebrow', v) : undefined}
                  onEditingChange={onEditingChange}
                  className={`text-[14px] font-semibold mb-2.5 ${
                    isDark ? 'text-white/85' : 'text-[#194D2E]'
                  }`}
                />
              )}
              {block.heading && (
                <EditableText
                  as="h2"
                  value={block.heading}
                  onEdit={onInlineEdit ? (v) => onInlineEdit('heading', v) : undefined}
                  onEditingChange={onEditingChange}
                  className={`font-bold leading-[1.06] tracking-[-0.04em] ${
                    isDark ? 'text-white' : 'text-[#194D2E]'
                  }`}
                  style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3rem)' }}
                />
              )}
            </div>
          )}

          <div className={`grid grid-cols-1 ${colClass} gap-5 sm:gap-6`}>
            {cards.map((card, i) => (
              <div
                key={`${card.title}-${i}`}
                className={`rounded-[16px] p-7 sm:p-8 flex flex-col ${
                  isDark
                    ? 'bg-white/10 border border-white/15 text-white'
                    : tone === 'sage'
                    ? 'bg-white text-[#0F1A14]'
                    : 'bg-[#EAF2ED] text-[#0F1A14]'
                }`}
              >
                {card.badge && (
                  <span
                    className={`text-xs font-bold tracking-[0.06em] uppercase mb-4 ${
                      isDark ? 'text-white/75' : 'text-[#194D2E]'
                    }`}
                  >
                    {card.badge}
                  </span>
                )}
                <h3
                  className={`text-xl font-bold tracking-[-0.025em] ${
                    isDark ? 'text-white' : 'text-[#194D2E]'
                  }`}
                >
                  {card.title}
                </h3>
                {card.description && (
                  <p
                    className={`mt-2.5 text-[15px] leading-[1.6] ${
                      isDark ? 'text-white/85' : 'text-[#526058]'
                    }`}
                  >
                    {card.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // spacer
  return (
    <div
      className={`${BG_TONE_CLASS[tone] || BG_TONE_CLASS.white} ${
        SPACER_HEIGHT[block.spacerHeight || 'md'] || SPACER_HEIGHT.md
      } flex items-center`}
      aria-hidden="true"
    >
      {block.showDivider && (
        <div className="max-w-[1360px] w-full mx-auto px-5 sm:px-8 lg:px-[35px]">
          <div
            className={`h-px w-full ${
              isDark ? 'bg-white/20' : 'bg-[#0F1A14]/12'
            }`}
          />
        </div>
      )}
    </div>
  );
}
