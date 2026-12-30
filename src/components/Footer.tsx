import { ArrowUp } from 'lucide-react';
import type { SiteContent } from '../types/shop';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  siteContent: SiteContent;
  onNavigate: (sectionId: string) => void;
}

export function Footer({ siteContent, onNavigate }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#EAF2ED] text-[#0F1A14] pb-20 md:pb-0 mt-16 md:mt-24">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#0F1A14]/12">
          <div className="md:col-span-5">
            <button
              type="button"
              aria-label="Kembali ke beranda DIRAWA"
              onClick={() => onNavigate('beranda')}
              className="cursor-pointer"
            >
              <BrandLogo variant="green" className="h-6 sm:h-7" />
            </button>
            <p className="mt-4 text-[15px] text-[#526058] max-w-sm leading-relaxed">
              {siteContent.shopDescription}
            </p>
          </div>

          <div className="md:col-span-3 md:col-start-7 flex flex-col items-start gap-2.5 text-[15px]">
            <h3 className="text-sm font-semibold text-[#194D2E] mb-1">
              Jelajahi
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="text-[#526058] hover:text-[#194D2E] transition-colors cursor-pointer"
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="text-[#526058] hover:text-[#194D2E] transition-colors cursor-pointer"
            >
              Daftar Menu
            </button>
            <button
              type="button"
              onClick={() => onNavigate('cerita')}
              className="text-[#526058] hover:text-[#194D2E] transition-colors cursor-pointer"
            >
              Cerita Kami
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lokasi')}
              className="text-[#526058] hover:text-[#194D2E] transition-colors cursor-pointer"
            >
              Lokasi & Jam Buka
            </button>
          </div>

          <div className="md:col-span-3 flex flex-col items-start gap-2.5 text-[15px]">
            <h3 className="text-sm font-semibold text-[#194D2E] mb-1">
              Hubungi Kami
            </h3>
            <a
              href={siteContent.phoneHref}
              className="text-[#526058] hover:text-[#194D2E] transition-colors tabular-nums"
            >
              {siteContent.phone}
            </a>
            <a
              href={siteContent.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#526058] hover:text-[#194D2E] transition-colors"
            >
              {siteContent.website}
            </a>
            <p className="text-sm text-[#526058] leading-relaxed">
              {siteContent.address}, {siteContent.city}
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-[#526058]">
          <p>
            © {new Date().getFullYear()} {siteContent.shopFullName}. Semua hak
            dilindungi.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#194D2E] hover:text-[#123922] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>Kembali ke atas</span>
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
