import { ExternalLink, MapPin } from 'lucide-react';
import type { SiteContent } from '../types/shop';
import { LokaleButton } from './LokaleButton';

interface LocationSectionProps {
  siteContent: SiteContent;
}

export function LocationSection({ siteContent }: LocationSectionProps) {
  const openingRows = [
    { days: siteContent.hoursRegularDays, time: siteContent.hoursRegularTime },
    { days: siteContent.hoursSaturdayDays, time: siteContent.hoursSaturdayTime },
  ];

  return (
    <section id="lokasi" className="bg-white">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] pt-20 md:pt-24">
        {/* Green gradient CTA banner matching lokale.coffee .lkh-member */}
        <div className="dirawa-gradient-banner rounded-[16px] px-7 py-10 sm:px-12 sm:py-12 md:px-14 md:py-[52px] text-white grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] items-center gap-7 lg:gap-14">
          <div>
            <h2
              className="font-bold text-white leading-[1.08] tracking-[-0.035em] mb-3.5"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
            >
              {siteContent.bannerTitle}
            </h2>
            <p className="text-[16px] sm:text-[18px] leading-[1.6] text-white/95 max-w-[560px]">
              {siteContent.bannerSubtitle}
            </p>
          </div>
          <div className="flex flex-col items-start gap-2.5">
            <LokaleButton
              label="Buka Google Maps"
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

        {/* Split Maps Embed + Location & Hours matching lokale.coffee .lkh-halal */}
        <div className="mt-20 md:mt-24 grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 lg:gap-14 items-center">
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
            <h2
              className="font-bold text-[#194D2E] leading-[1.06] tracking-[-0.04em]"
              style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3rem)' }}
            >
              Lokasi &amp; jam buka
            </h2>
            <p className="mt-4 text-[17px] leading-[1.65] text-[#526058]">
              {siteContent.address}, {siteContent.city}
            </p>

            <dl className="mt-6 divide-y divide-[#0F1A14]/12 border-t border-b border-[#0F1A14]/12">
              {openingRows.map((row) => (
                <div
                  key={row.days}
                  className="py-3.5 flex items-baseline justify-between gap-4"
                >
                  <dt className="text-[15px] text-[#526058]">{row.days}</dt>
                  <dd className="text-[15px] font-semibold text-[#194D2E] tabular-nums">
                    {row.time}
                  </dd>
                </div>
              ))}
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="text-[15px] text-[#526058]">Telepon</dt>
                <dd>
                  <a
                    href={siteContent.phoneHref}
                    className="text-[15px] font-semibold text-[#0F1A14] hover:text-[#194D2E] transition-colors tabular-nums"
                  >
                    {siteContent.phone}
                  </a>
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="text-[15px] text-[#526058]">Situs</dt>
                <dd>
                  <a
                    href={siteContent.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#0F1A14] hover:text-[#194D2E] transition-colors"
                  >
                    <span>{siteContent.website}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>

            {/* Soft green tinted badge block matching lokale.coffee .lkh-halal__badge */}
            <div className="mt-6 inline-flex items-center gap-3.5 px-4 py-3 rounded-[12px] bg-[#EAF2ED]">
              <MapPin
                className="w-6 h-6 text-[#194D2E] shrink-0"
                aria-hidden="true"
              />
              <div className="flex flex-col leading-[1.3]">
                <span className="text-[12px] text-[#526058]">
                  Kode lokasi Google Maps
                </span>
                <strong className="text-[15px] font-bold tracking-[0.02em] text-[#0F1A14] font-mono">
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
