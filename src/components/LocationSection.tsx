import { ExternalLink, MapPin } from 'lucide-react';
import type { PageBlock, SiteContent } from '../types/shop';
import { EditableText } from './EditableText';
import { LokaleButton } from './LokaleButton';

interface LocationSectionProps {
  siteContent: SiteContent;
  block?: PageBlock;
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

export function LocationSection({
  siteContent,
  block,
  onInlineEdit,
  onEditingChange,
}: LocationSectionProps) {
  const openingRows = [
    { days: siteContent.hoursRegularDays, time: siteContent.hoursRegularTime },
    { days: siteContent.hoursSaturdayDays, time: siteContent.hoursSaturdayTime },
  ];
  const tone = block?.bgTone || 'white';
  const isDark = tone === 'green';
  const pad = PAD_MAP[block?.padding || 'normal'] || PAD_MAP.normal;
  const showBanner = block?.showBanner !== false;
  const heading = block?.heading?.trim() || 'Lokasi & jam buka';
  const bannerTitle = block?.eyebrow?.trim() || siteContent.bannerTitle;
  const bannerSubtitle = block?.body?.trim() || siteContent.bannerSubtitle;
  const bannerBtn = block?.buttonLabel?.trim() || 'Buka Google Maps';

  return (
    <section id="lokasi" className={BG_MAP[tone] || BG_MAP.white}>
      <div className={`max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] ${pad}`}>
        {/* Green gradient CTA banner matching lokale.coffee .lkh-member */}
        {showBanner && (
          <div className="dirawa-gradient-banner rounded-[16px] px-7 py-10 sm:px-12 sm:py-12 md:px-14 md:py-[52px] text-white grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] items-center gap-7 lg:gap-14">
            <div>
              <EditableText
                as="h2"
                value={bannerTitle}
                onEdit={onInlineEdit ? (v) => onInlineEdit('eyebrow', v) : undefined}
                onEditingChange={onEditingChange}
                className="font-bold text-white leading-[1.08] tracking-[-0.035em] mb-3.5"
                style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
              />
              <EditableText
                as="p"
                value={bannerSubtitle}
                multiline
                onEdit={onInlineEdit ? (v) => onInlineEdit('body', v) : undefined}
                onEditingChange={onEditingChange}
                className="text-[16px] sm:text-[18px] leading-[1.6] text-white/95 max-w-[560px]"
              />
            </div>
            <div className="flex flex-col items-start gap-2.5">
              <LokaleButton
                label={bannerBtn}
                variant="white"
                href={siteContent.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              />
              <p className="text-[13px] text-white/85 pl-1">
                Rute dibuka di tab baru.
              </p>
            </div>
          </div>
        )}

        {/* Split Maps Embed + Location & Hours matching lokale.coffee .lkh-halal */}
        <div
          className={`${
            showBanner ? 'mt-20 md:mt-24' : ''
          } grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 lg:gap-14 items-center`}
        >
          <div className="rounded-[16px] overflow-hidden bg-[#EAF2ED] w-full h-[340px] sm:h-[400px] lg:h-[440px]">
            <iframe
              title={`Peta lokasi ${siteContent.shopFullName}`}
              src={siteContent.mapsEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>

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
            <p
              className={`mt-4 text-[17px] leading-[1.65] ${
                isDark ? 'text-white/85' : 'text-[#526058]'
              }`}
            >
              {siteContent.address}, {siteContent.city}
            </p>

            <dl
              className={`mt-6 divide-y border-t border-b ${
                isDark
                  ? 'divide-white/15 border-white/15'
                  : 'divide-[#0F1A14]/12 border-[#0F1A14]/12'
              }`}
            >
              {openingRows.map((row) => (
                <div
                  key={row.days}
                  className="py-3.5 flex items-baseline justify-between gap-4"
                >
                  <dt
                    className={`text-[15px] ${
                      isDark ? 'text-white/80' : 'text-[#526058]'
                    }`}
                  >
                    {row.days}
                  </dt>
                  <dd
                    className={`text-[15px] font-semibold tabular-nums ${
                      isDark ? 'text-white' : 'text-[#194D2E]'
                    }`}
                  >
                    {row.time}
                  </dd>
                </div>
              ))}
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt
                  className={`text-[15px] ${
                    isDark ? 'text-white/80' : 'text-[#526058]'
                  }`}
                >
                  Telepon
                </dt>
                <dd>
                  <a
                    href={siteContent.phoneHref}
                    className={`text-[15px] font-semibold transition-colors tabular-nums ${
                      isDark
                        ? 'text-white hover:text-white/80'
                        : 'text-[#0F1A14] hover:text-[#194D2E]'
                    }`}
                  >
                    {siteContent.phone}
                  </a>
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt
                  className={`text-[15px] ${
                    isDark ? 'text-white/80' : 'text-[#526058]'
                  }`}
                >
                  Situs
                </dt>
                <dd>
                  <a
                    href={siteContent.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 text-[15px] font-semibold transition-colors ${
                      isDark
                        ? 'text-white hover:text-white/80'
                        : 'text-[#0F1A14] hover:text-[#194D2E]'
                    }`}
                  >
                    <span>{siteContent.website}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>

            {/* Soft green tinted badge block matching lokale.coffee .lkh-halal__badge */}
            <div
              className={`mt-6 inline-flex items-center gap-3.5 px-4 py-3 rounded-[12px] ${
                isDark ? 'bg-white/15' : 'bg-[#EAF2ED]'
              }`}
            >
              <MapPin
                className={`w-6 h-6 shrink-0 ${
                  isDark ? 'text-white' : 'text-[#194D2E]'
                }`}
                aria-hidden="true"
              />
              <div className="flex flex-col leading-[1.3]">
                <span
                  className={`text-[12px] ${
                    isDark ? 'text-white/80' : 'text-[#526058]'
                  }`}
                >
                  Kode lokasi Google Maps
                </span>
                <strong
                  className={`text-[15px] font-bold tracking-[0.02em] font-mono ${
                    isDark ? 'text-white' : 'text-[#0F1A14]'
                  }`}
                >
                  {siteContent.plusCode}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
