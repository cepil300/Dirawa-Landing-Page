import { useCallback, useEffect, useState } from 'react';
import { CeritaPage } from './components/CeritaPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LocationSection } from './components/LocationSection';
import { MenuSection } from './components/MenuSection';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ProductModal } from './components/ProductModal';
import { RandomHighlightSection } from './components/RandomHighlightSection';
import { StorySection } from './components/StorySection';
import { FULL_MENU } from './data/menu';
import { joinBase, stripBase } from './lib/assetUrl';
import type { MenuCategory, MenuItem } from './types/shop';

type AppTab = 'beranda' | 'menu' | 'cerita';

function getTabFromPath(pathname: string): AppTab {
  const clean = stripBase(pathname).replace(/\/+$/, '').toLowerCase();
  if (clean === '/menu') return 'menu';
  if (clean === '/cerita') return 'cerita';
  return 'beranda';
}

function getPathForTab(tab: AppTab): string {
  if (tab === 'menu') return joinBase('/menu');
  if (tab === 'cerita') return joinBase('/cerita');
  return joinBase('/');
}

function syncUrl(path: string) {
  try {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
  } catch {
    // Ignore history restrictions in sandboxed iframes
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(() =>
    getTabFromPath(window.location.pathname)
  );
  const [selectedCategory, setSelectedCategory] = useState<
    'Semua' | MenuCategory
  >('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<MenuItem | null>(null);
  const [activeSection, setActiveSection] = useState<string>(() =>
    getTabFromPath(window.location.pathname)
  );

  useEffect(() => {
    const handlePopState = () => {
      const tab = getTabFromPath(window.location.pathname);
      setActiveTab(tab);
      setActiveSection(tab);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (activeTab === 'menu') {
      document.title = 'Menu — Dirawa Coffee Cipondoh';
    } else if (activeTab === 'cerita') {
      document.title = 'Cerita Kami — Dirawa Coffee Cipondoh';
    } else {
      document.title = 'Dirawa Coffee Cipondoh — Kedai Kopi Tepi Danau';
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'beranda') return;
    const sectionIds = ['beranda', 'cerita', 'lokasi'];
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = 'beranda';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeTab]);

  const handleNavigate = useCallback(
    (target: string) => {
      if (target === 'menu') {
        setActiveTab('menu');
        setActiveSection('menu');
        syncUrl(getPathForTab('menu'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (target === 'cerita') {
        setActiveTab('cerita');
        setActiveSection('cerita');
        syncUrl(getPathForTab('cerita'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      syncUrl(getPathForTab('beranda'));

      const scrollToTarget = () => {
        setActiveSection(target);
        if (target === 'beranda') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const el = document.getElementById(target);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };

      if (activeTab !== 'beranda') {
        setActiveTab('beranda');
        window.setTimeout(scrollToTarget, 60);
      } else {
        scrollToTarget();
      }
    },
    [activeTab]
  );

  const handleSelectMenuCategory = useCallback((category: MenuCategory) => {
    setSelectedCategory(category);
    setSearchQuery('');
    setActiveTab('menu');
    setActiveSection('menu');
    syncUrl(getPathForTab('menu'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F1A14]">
      <Header
        activeTab={activeTab}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        {activeTab === 'beranda' ? (
          <>
            <HeroSection
              onExploreMenu={() => handleNavigate('menu')}
              onVisitLocation={() => handleNavigate('lokasi')}
            />

            <RandomHighlightSection
              items={FULL_MENU}
              onSelectItem={setActiveProduct}
              onOpenMenuTab={() => handleNavigate('menu')}
              isModalOpen={activeProduct !== null}
            />

            <StorySection
              onSelectMenuCategory={handleSelectMenuCategory}
              onOpenCeritaTab={() => handleNavigate('cerita')}
            />

            <LocationSection />
          </>
        ) : activeTab === 'menu' ? (
          <MenuSection
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onCategoryChange={setSelectedCategory}
            onSearchChange={setSearchQuery}
            onSelectItem={setActiveProduct}
          />
        ) : (
          <CeritaPage
            onOpenMenu={(cat = 'Semua') => handleSelectMenuCategory(cat as MenuCategory)}
            onVisitLocation={() => handleNavigate('lokasi')}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <MobileBottomNav
        activeTab={activeTab}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <ProductModal
        item={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
}
