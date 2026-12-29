import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  activeTab: 'beranda' | 'menu' | 'cerita';
  activeSection: string;
  onNavigate: (target: string) => void;
}

export function Header({
  activeTab,
  activeSection,
  onNavigate,
}: HeaderProps) {
  const navLinks = [
    { label: 'Beranda', id: 'beranda' },
    { label: 'Daftar Menu', id: 'menu' },
    { label: 'Cerita Kami', id: 'cerita' },
    { label: 'Lokasi', id: 'lokasi' },
  ];

  const isLinkActive = (id: string) => {
    if (id === 'menu') return activeTab === 'menu';
    if (id === 'cerita') return activeTab === 'cerita';
    if (activeTab !== 'beranda') return false;
    return activeSection === id;
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#0F1A14]/10">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-[35px] h-14 md:h-[72px] flex items-center justify-between gap-8">
        <button
          type="button"
          aria-label="Beranda DIRAWA"
          onClick={() => onNavigate('beranda')}
          className="flex items-center shrink-0 cursor-pointer"
        >
          <BrandLogo variant="green" className="h-[22px] md:h-[26px]" />
        </button>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#526058]"
        >
          {navLinks.map((link) => {
            const active = isLinkActive(link.id);
            return (
              <button
                key={link.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigate(link.id)}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#194D2E] font-semibold'
                    : 'hover:text-[#194D2E]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('lokasi')}
            className="inline-flex items-center justify-center h-9 md:h-10 px-4 md:px-5 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cari Lokasi
          </button>
        </div>
      </div>
    </header>
  );
}
