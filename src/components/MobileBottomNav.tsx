import { BookOpen, Coffee, Home, MapPin } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: 'beranda' | 'menu' | 'cerita';
  activeSection: string;
  onNavigate: (target: string) => void;
}

export function MobileBottomNav({
  activeTab,
  activeSection,
  onNavigate,
}: MobileBottomNavProps) {
  const tabs = [
    { id: 'beranda', label: 'Beranda', Icon: Home },
    { id: 'menu', label: 'Menu', Icon: Coffee },
    { id: 'cerita', label: 'Cerita', Icon: BookOpen },
    { id: 'lokasi', label: 'Lokasi', Icon: MapPin },
  ];

  const isTabActive = (id: string) => {
    if (id === 'menu') return activeTab === 'menu';
    if (id === 'cerita') return activeTab === 'cerita';
    if (activeTab !== 'beranda') return false;
    return activeSection === id;
  };

  return (
    <nav
      aria-label="Navigasi seluler"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/96 backdrop-blur-sm border-t border-[#0F1A14]/10 pb-safe"
    >
      <div className="grid grid-cols-4 h-14 items-center">
        {tabs.map(({ id, label, Icon }) => {
          const isActive = isTabActive(id);
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors cursor-pointer ${
                isActive ? 'text-[#194D2E]' : 'text-[#526058]'
              }`}
            >
              <Icon className="w-[18px] h-[18px] stroke-[1.8]" aria-hidden="true" />
              <span className="text-[11px] font-semibold whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
